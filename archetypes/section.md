{{- $folder := path.Base (path.Dir .File.Path) -}}
{{- $weight := 1 -}}
{{- with findRESubmatch `^(\d+)-` $folder 1 -}}{{- $weight = int (strings.TrimLeft "0" (index (index . 0) 1) | default "0") -}}{{- end -}}
---
title: {{ replaceRE `^\d+-` "" $folder | humanize }}
weight: {{ $weight }}
status: planned        # planned | draft | reviewed | mastered
updated: {{ now.Format "2006-01-02" }}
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
