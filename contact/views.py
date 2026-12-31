
import hashlib
from datetime import timedelta

from django.conf import settings
from django.contrib import messages
from django.core.cache import cache
from django.core.mail import EmailMessage
from django.shortcuts import render, redirect
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from .forms import ContactMessageForm
from .models import ContactMessage


def contact(request):
    return render(request, 'contact/contact.html')


def safe_redirect_back(request):
    """
    Возвращает пользователя на предыдущую страницу,
    только если адрес принадлежит этому же сайту.
    """

    referer = request.META.get('HTTP_REFERER')

    if referer and url_has_allowed_host_and_scheme(
        referer,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure()
    ):
        return redirect(referer)

    return redirect('core:home')


def is_rate_limited(request):
    """
    Ограничивает количество попыток отправки:
    максимум 5 за 1 час с одного IP.
    """

    ip_address = request.META.get('REMOTE_ADDR', 'unknown')

    ip_hash = hashlib.sha256(
        ip_address.encode('utf-8')
    ).hexdigest()

    cache_key = f'contact_rate_{ip_hash}'

    # Атомарно создаём счётчик, если его ещё нет.
    if cache.add(cache_key, 1, timeout=3600):
        return False

    # Если счётчик уже существует, увеличиваем его.
    try:
        attempts = cache.incr(cache_key)

    except ValueError:
        # Счётчик мог истечь между операциями.
        if cache.add(cache_key, 1, timeout=3600):
            return False

        try:
            attempts = cache.incr(cache_key)
        except ValueError:
            return True

    return attempts > 5


@require_POST
def send_message(request):

    # 1. Honeypot — обнаружение простых ботов.
    if request.POST.get('company_website', '').strip():
        messages.success(
            request,
            'Сообщение успешно отправлено! Спасибо за обращение.'
        )
        return safe_redirect_back(request)

    # 2. Ограничение частоты отправки.
    if is_rate_limited(request):
        messages.error(
            request,
            'Слишком много попыток отправки. Попробуйте позже.'
        )
        return safe_redirect_back(request)

    # 3. Проверка формы.
    form = ContactMessageForm(request.POST)

    if not form.is_valid():
        messages.error(
            request,
            'Не удалось отправить сообщение. '
            'Проверьте правильность заполнения полей.'
        )
        return safe_redirect_back(request)

    email_address = form.cleaned_data['email']
    message_text = form.cleaned_data['message']

    # 4. Защита от одинаковых повторных заявок.
    duplicate_exists = ContactMessage.objects.filter(
        email__iexact=email_address,
        message=message_text,
        created_at__gte=timezone.now() - timedelta(minutes=2)
    ).exists()

    if duplicate_exists:
        messages.success(
            request,
            'Такая заявка уже получена. Ожидайте ответа!'
        )
        return safe_redirect_back(request)

    # 5. Сохранение заявки в базе данных.
    contact_message = form.save()

    subject = (
        f'Новая заявка с JAGERR PORT от {contact_message.email}'
    )

    body = (
        f'Новая заявка с сайта JAGERR PORT\n\n'
        f'Email отправителя: {contact_message.email}\n'
        f'Дата: {contact_message.created_at:%d.%m.%Y %H:%M}\n\n'
        f'Сообщение:\n{contact_message.message}'
    )

    # 6. Отправка уведомления на почту.
    try:
        email = EmailMessage(
            subject=subject,
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[settings.CONTACT_RECEIVER_EMAIL],
            reply_to=[contact_message.email],
        )

        sent_count = email.send(fail_silently=False)

        if sent_count == 0:
            raise RuntimeError(
                'Почтовый сервер не подтвердил отправку.'
            )

    except Exception:
        messages.warning(
            request,
            'Заявка сохранена, но уведомление на почту пока не отправлено.'
        )

    else:
        messages.success(
            request,
            'Сообщение успешно отправлено! Спасибо за обращение.'
        )

    return safe_redirect_back(request)
