
from django import forms
from .models import ContactMessage


class ContactMessageForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = ['email', 'message']

        widgets = {
            'email': forms.EmailInput(attrs={
                'placeholder': 'Введите вашу почту',
                'autocomplete': 'email',
            }),
            'message': forms.Textarea(attrs={
                'placeholder': 'Расскажите о вашем предложении...',
                'rows': 5,
            }),
        }

    def clean_email(self):
        email = self.cleaned_data['email'].strip()
        return email


