{{- /*
  One archetype for everything under content/journeys/. The kind is detected from the path:
    journeys/<slug>/_index.md                 → journey (book)
    journeys/<slug>/<NN-slug>/_index.md       → chapter
    journeys/<slug>/<NN-slug>/<NN-slug>/index.md → section
  You can also force a kind:  hugo new content --kind chapter|section <path>
*/ -}}
{{- $file := .File.Path -}}
{{- $dir := path.Dir $file -}}
{{- $depth := len (split (strings.TrimPrefix "journeys/" $dir) "/") -}}
{{- $folder := path.Base $dir -}}
{{- $slug := replaceRE `^\d+-` "" $folder -}}
{{- $weight := 1 -}}
{{- with findRESubmatch `^(\d+)-` $folder 1 -}}{{- $weight = int (strings.TrimLeft "0" (index (index . 0) 1) | default "0") -}}{{- end -}}
{{- $title := $slug | humanize -}}
{{- $today := now.Format "2006-01-02" -}}
{{- if eq (path.Base $file) "index.md" -}}
---
title: {{ $title }}
weight: {{ $weight }}
status: planned        # planned | draft | reviewed | mastered
updated: {{ $today }}
# notebook_page: 1
# est_minutes: 30     # optional time estimate
# pages: "15–30"      # optional book page range
tags: []
resources: []
---
```mermaid
flowchart LR
  A[Idea] --> B[Redraw it from the notebook]
```

## Key notes
- 
{{- else if eq $depth 1 -}}
---
title: {{ $title }} journey
short: {{ $title }}         # short name for pills and lists
goal: ""
status: planned       # active | planned | done
started: {{ $today }}
target: {{ (now.AddDate 0 6 0).Format "2006-01-02" }}
weight: 10            # order on Home
---
{{- else -}}
---
title: {{ $title }}
summary: ""
weight: {{ $weight }}
milestones:
  - { text: "First milestone", done: false, due: {{ (now.AddDate 0 1 0).Format "2006-01-02" }} }
---
{{- end }}
