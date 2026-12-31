from django.shortcuts import render

def about(request):
    return render(request, 'about/about.html')


def directions(request):
    return render(request, 'about/directions.html')
