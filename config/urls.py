
from django.contrib import admin
from django.urls import path, include

from about import views as about_views

urlpatterns = [
    path('admin/', admin.site.urls),

    path('', include('core.urls')),

    path('about/', about_views.about, name='about'),
    path('directions/', about_views.directions, name='directions'),

    path('portfolio/', include('portfolio.urls')),
    path('gallery/', include('gallery.urls')),
    path('contact/', include('contact.urls')),
]
