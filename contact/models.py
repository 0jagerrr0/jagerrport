
from django.db import models


class ContactMessage(models.Model):
    email = models.EmailField(
        verbose_name='Электронная почта'
    )

    message = models.TextField(
        verbose_name='Сообщение'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата отправки'
    )

    is_read = models.BooleanField(
        default=False,
        verbose_name='Прочитано'
    )

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Сообщение'
        verbose_name_plural = 'Сообщения'

    def __str__(self):
        return f'{self.email} — {self.created_at:%d.%m.%Y %H:%M}'
