{{- $folder := path.Base (path.Dir .File.Path) -}}
{{- $weight := 1 -}}
{{- with findRESubmatch `^(\d+)-` $folder 1 -}}{{- $weight = int (strings.TrimLeft "0" (index (index . 0) 1) | default "0") -}}{{- end -}}
---
title: {{ replaceRE `^\d+-` "" $folder | humanize }}
summary: ""
weight: {{ $weight }}
milestones:
  - { text: "First milestone", done: false, due: {{ (now.AddDate 0 1 0).Format "2006-01-02" }} }
---
