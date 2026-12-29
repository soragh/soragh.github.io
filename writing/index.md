---
layout: default
title: "Writing"
description: "Articles and field notes by Soragh Rimal on data engineering, web extraction at scale, and engineering team leadership."
permalink: /writing/
---

<section class="detail-page">
  <div class="container container--narrow">
    <header class="detail-header">
      <div class="eyebrow">Writing</div>
      <h1>Notes on data &amp; engineering leadership</h1>
      <p class="lead">Practical lessons from building reliable data pipelines, improving delivery quality, and leading technical teams.</p>
    </header>

    <div class="post-list">
      {% for post in site.posts %}
      <a class="post-item" href="{{ post.url | relative_url }}">
        <div>
          <h3>{{ post.title }}</h3>
          {% if post.description %}
          <p>{{ post.description }}</p>
          {% endif %}
        </div>
        <time class="post-date" datetime="{{ post.date | date_to_xmlschema }}">
          {{ post.date | date: "%b %-d, %Y" }}
        </time>
      </a>
      {% endfor %}
    </div>
  </div>
</section>
