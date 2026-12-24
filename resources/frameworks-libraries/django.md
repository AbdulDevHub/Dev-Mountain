---
id: django
title: Django
sidebar_label: Django
description: "Django in plain words: models, views, URLs, templates, forms, logins and a REST API, built up as one small notes app."
tags: [django, python, backend, web, rest-api, cheatsheet]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Django** is a Python framework for building whole websites. It's like a furnished house: logins, a database layer, forms and an admin page are there on the first day, and you follow its way of doing things.

<Flow
  play
  caption="What happens when someone opens /notes/7/."
  steps={[
    { title: "urls.py", note: "Which function handles this address?" },
    { title: "views.py", note: "Your function does the work" },
    { title: "models.py", note: "Gets note 7 from the database" },
    { title: "Template", note: "Puts it into a page" },
  ]}
/>

Not sure Django is the right pick? See the [Backend Frameworks Comparison](./backend-frameworks-comparison.md).

## If You Only Remember Six Things

1. **URL, view, model, template.** Every page goes through these four.
2. **A project holds apps.** The project is the whole site, and an app is one part of it, such as notes.
3. **Changed a model? Run two commands:** `makemigrations`, then `migrate`.
4. **You rarely write SQL.** `Note.objects.filter(...)` does it for you.
5. **Every POST form needs `{% csrf_token %}`.**
6. **The admin page is free.** Register a model, and you can edit it at `/admin/`.

## 1. Start a Project

<div className="lead">

Make a project, make an app inside it, and start the server.

</div>

```bash
uv init mysite && cd mysite
uv add django
uv run django-admin startproject config .
uv run python manage.py startapp notes
uv run python manage.py migrate
uv run python manage.py runserver
```

Open `http://localhost:8000`. Then tell Django about your app:

```python title="config/settings.py"
INSTALLED_APPS = [
    "notes",
    # keep the ones already here
]
```

<div className="stack">

| File | What it's for |
| --- | --- |
| `manage.py` | Runs every command |
| `config/settings.py` | All the settings |
| `config/urls.py` | The site's list of addresses |
| `notes/models.py` | What you store |
| `notes/views.py` | What each page does |

</div>

## 2. Models: What You Store

<div className="lead">

A model is a Python class, and Django turns it into a database table.

</div>

```python title="notes/models.py"
from django.db import models


class Note(models.Model):
    title = models.CharField(max_length=100)
    body = models.TextField(blank=True)
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
```

After every change to a model, run both of these:

```bash
uv run python manage.py makemigrations   # write down what changed
uv run python manage.py migrate          # change the database
```

Commit the migration files, because everyone else's database needs the same changes.

<details>
<summary>Linking Two Models</summary>

This is an example to copy from. The rest of this page is written **without** an owner.

```python
from django.conf import settings


class Tag(models.Model):
    name = models.CharField(max_length=50)


class Note(models.Model):
    # the fields from above, and:
    owner = models.ForeignKey(settings.AUTH_USER_MODEL,
                              on_delete=models.CASCADE)
    tags = models.ManyToManyField(Tag, blank=True)
```

- **`ForeignKey`:** many notes belong to one person.
- **`ManyToManyField`:** a note has many tags, and a tag has many notes.
- **`on_delete=CASCADE`:** deleting the person deletes their notes too.
- **Already have notes?** `makemigrations` asks who should own them.
- **Every new note now needs an owner.** In a view, use `note = form.save(commit=False)`, set `note.owner = request.user`, then `note.save()`. The test in section 9 needs a user too.
- **Show people only their own.** In `note_list`, use `Note.objects.filter(owner=request.user)`, with `@login_required` above it.
- **The API must check it as well,** or everyone who logs in can read and delete everyone's notes. In `NoteViewSet`, add:

```python
    def get_queryset(self):
        return super().get_queryset().filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
```

</details>

## 3. Asking the Database

<div className="lead">

Use `Note.objects`. Nothing is fetched until you actually use the result.

</div>

<div className="stack">

| You want | Write |
| --- | --- |
| Everything, newest first | `Note.objects.order_by("-created")` |
| Only some | `Note.objects.filter(title__icontains="milk")` |
| All except some | `Note.objects.exclude(body="")` |
| Exactly one | `Note.objects.get(pk=7)` |
| How many | `Note.objects.count()` |
| Is there any? | `Note.objects.filter(pk=7).exists()` |
| Add one | `Note.objects.create(title="Milk")` |
| Change many | `Note.objects.filter(body="").update(body="-")` |
| Delete some | `Note.objects.filter(pk=7).delete()` |

</div>

- **The two underscores ask a question:** `__icontains` (contains, ignoring capitals), `__gte` (this or more), `__in` (one of these).
- **`get` fails if there isn't exactly one.** In a page, use `get_object_or_404`.

To try things out by hand:

```bash
uv run python manage.py shell
```

<details>
<summary>The Slow Page Trap (N+1 Queries)</summary>

Showing 100 notes with each owner's name can ask the database 101 times: once for the notes, then once for each owner. Fetch them together:

```python
Note.objects.select_related("owner")    # a ForeignKey
Note.objects.prefetch_related("tags")   # a ManyToManyField
```

</details>

## 4. Views and URLs

<div className="lead">

A view is a function that gets a request and gives back a page. `urls.py` says which address goes to which view.

</div>

```python title="notes/views.py"
from django.shortcuts import get_object_or_404, render

from .models import Note


def note_list(request):
    notes = Note.objects.order_by("-created")
    return render(request, "notes/list.html", {"notes": notes})


def note_detail(request, pk):
    note = get_object_or_404(Note, pk=pk)
    return render(request, "notes/detail.html", {"note": note})
```

```python title="notes/urls.py"
from django.urls import path

from . import views

urlpatterns = [
    path("", views.note_list, name="note-list"),
    path("<int:pk>/", views.note_detail, name="note-detail"),
]
```

```python title="config/urls.py"
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("notes/", include("notes.urls")),
]
```

`<int:pk>` catches the number in the address and hands it to your view. `pk` is short for primary key, the note's ID.

## 5. Templates: The Page Itself

<div className="lead">

`{{ }}` shows a value, and `{% %}` does something.

</div>

```django title="notes/templates/notes/list.html"
<h1>Notes</h1>
{% for note in notes %}
  <a href="{% url 'note-detail' note.pk %}">{{ note.title }}</a>
{% empty %}
  <p>Nothing yet.</p>
{% endfor %}
```

```django title="notes/templates/notes/detail.html"
<h1>{{ note.title }}</h1>
<p>{{ note.body }}</p>
<a href="{% url 'note-list' %}">All notes</a>
```

- **`{% url %}` builds the address from its name,** so you can change addresses later without breaking links.
- **Shared layout:** put it in `base.html` with a `{% block content %}{% endblock %}`, and start other pages with `{% extends "base.html" %}`.
- **CSS and images:** put them in `notes/static/notes/`, write `{% load static %}` at the top, then `{% static 'notes/style.css' %}`.
- Django makes values safe to show, so someone can't put a script in a title. Don't switch that off with `|safe` for text that people typed.

## 6. Forms

<div className="lead">

Make the form from the model. Django draws it, checks it and saves it.

</div>

```python title="notes/forms.py"
from django import forms

from .models import Note


class NoteForm(forms.ModelForm):
    class Meta:
        model = Note
        fields = ["title", "body"]
```

```python title="notes/views.py"
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect

from .forms import NoteForm


@login_required
def note_add(request):
    form = NoteForm(request.POST or None)
    if form.is_valid():
        note = form.save()
        return redirect("note-detail", pk=note.pk)
    return render(request, "notes/form.html", {"form": form})
```

```django title="notes/templates/notes/form.html"
<form method="post">
  {% csrf_token %}
  {{ form }}
  <button>Save</button>
</form>
```

Add `path("add/", views.note_add, name="note-add")` to `notes/urls.py`.

- **`{% csrf_token %}`** proves that the form came from your site. Without it, another website could send forms in your visitor's name.
- **Go somewhere else after saving,** so refreshing the page doesn't save it twice.

## 7. Logins and the Admin Page

<div className="lead">

Both are already built. Never write your own password code.

</div>

```bash
uv run python manage.py createsuperuser
```

```python title="notes/admin.py"
from django.contrib import admin

from .models import Note

admin.site.register(Note)
```

Now you can add, change and delete notes at `/admin/`.

**For your own login page,** Django brings the addresses, and you write the page:

```python title="config/urls.py"
# add this line to urlpatterns:
path("accounts/", include("django.contrib.auth.urls")),
```

```python title="config/settings.py"
LOGIN_REDIRECT_URL = "note-list"    # where to go after logging in
LOGOUT_REDIRECT_URL = "note-list"   # and after logging out
```

```django title="notes/templates/registration/login.html"
<form method="post">
  {% csrf_token %}
  {{ form }}
  <button>Log in</button>
</form>
```

Logging out has to be a button in a form, because a plain link gives an error (405):

```django
<form method="post" action="{% url 'logout' %}">
  {% csrf_token %}
  <button>Log out</button>
</form>
```

<div className="stack">

| You want | Use |
| --- | --- |
| Only people who logged in | `@login_required` above the view |
| Who is this? | `request.user` |
| In a template | `{% if user.is_authenticated %}` |

</div>

Being logged in isn't the same as being allowed. If your notes have an `owner` (see [Linking Two Models](#2-models-what-you-store)), check that too:

```python
@login_required
def note_detail(request, pk):
    note = get_object_or_404(Note, pk=pk, owner=request.user)
    return render(request, "notes/detail.html", {"note": note})
```

## 8. A REST API

<div className="lead">

An **API** is a set of addresses that give programs data instead of pages. **Django REST Framework** builds one from your model.

</div>

You need one when a phone app or a separate frontend uses your data. **REST** is the usual style: one address per thing, and GET, POST, PUT and DELETE say what to do with it.

```bash
uv add djangorestframework
```

Then add `"rest_framework"` to `INSTALLED_APPS`.

```python title="notes/api.py"
from rest_framework import permissions, serializers, viewsets

from .models import Note


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ["id", "title", "body"]


class NoteViewSet(viewsets.ModelViewSet):
    queryset = Note.objects.order_by("-created")
    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated]
```

```python title="config/urls.py"
from rest_framework.routers import DefaultRouter

from notes.api import NoteViewSet

router = DefaultRouter()
router.register("notes", NoteViewSet, basename="api-note")

# add this line to urlpatterns:
#   path("api/", include(router.urls)),
```

That gives you list, read, add, change and delete at `/api/notes/`. A **serializer** turns a note into JSON, and checks the JSON that comes in.

**Keep the `basename`.** Without it, the API takes the names `note-list` and `note-detail` too, and the links on your normal pages open the API instead.

:::warning Without That Permission Line, Anyone Can Write
A new API is open to everybody until you say otherwise. Leave out `permission_classes`, and a stranger can add and delete notes.
:::

## 9. Test It

<div className="lead">

Django gives each test an empty database and a pretend browser.

</div>

```python title="notes/tests.py"
from django.test import TestCase

from .models import Note


class NoteTests(TestCase):
    def test_list_shows_notes(self):
        Note.objects.create(title="Milk")
        page = self.client.get("/notes/")
        self.assertContains(page, "Milk")
```

```bash
uv run python manage.py test
```

## 10. Before It Goes Live

<div className="lead">

Turn off debug mode, take the secret out of the code, and let Django check the rest.

</div>

1. **`DEBUG = False`.** Otherwise every error shows your code and settings to strangers.
2. **Read `SECRET_KEY` from the environment,** never from Git.
3. **Fill in `ALLOWED_HOSTS`** with your address, such as `["example.com"]`.
4. **Use PostgreSQL,** a full database program, instead of the SQLite file.
5. **Set `STATIC_ROOT = BASE_DIR / "staticfiles"`,** then gather the CSS and images there. Django doesn't serve them by itself once debug is off, so your web server has to.
6. **Run it with a real server,** such as Gunicorn, a program that runs Python sites for many visitors at once. `runserver` is only for your computer.

```bash
# copy CSS and images into STATIC_ROOT
uv run python manage.py collectstatic

# list what you forgot
uv run python manage.py check --deploy
```

## When It Breaks

<Choose
  caption="What went wrong?"
  rows={[
    { when: "no such table", pick: "Run migrate" },
    { when: "No changes detected", pick: "Add the app to INSTALLED_APPS" },
    { when: "TemplateDoesNotExist", pick: "Check the folder", why: "notes/templates/notes/list.html, with notes twice" },
    { when: "CSRF verification failed", pick: "Add {% csrf_token %} to the form" },
    { when: "NoReverseMatch", pick: "Check the name in urls.py", why: "Or a number is missing from {% url %}" },
    { when: "The CSS is gone once it's live", pick: "Set STATIC_ROOT and run collectstatic", why: "Then let your web server serve that folder" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which four pieces does every page go through?", answer: "URL, view, model, template." },
    { ask: "You added a field to a model. What now?", answer: "makemigrations, then migrate." },
    { ask: "Why does a POST form need csrf_token?", answer: "It proves the form came from your own site and not from someone else's." },
    { ask: "What's the difference between filter and get?", answer: "filter gives you any number of results. get wants exactly one, and fails otherwise." },
    { ask: "Who can use a new REST API?", answer: "Everyone, until you set permissions." },
  ]}
/>

**Watch it explained:** [Python Backend Web Development Course](https://www.youtube.com/watch?v=jBzwzrDvZ18&t=13108s) (freeCodeCamp.org). Django starts at 3:38:28, after a Python beginner's course, and the REST part is at 9:07:59.

**Go deeper:** the [official tutorial](https://docs.djangoproject.com/en/stable/intro/tutorial01/) and [Django REST Framework](https://www.django-rest-framework.org/).
