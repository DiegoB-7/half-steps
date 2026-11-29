{{- $name := path.Base .File.Path | strings.TrimSuffix ".md" -}}
{{- $date := now.Format "2006-01-02" -}}
{{- with findRE `^\d{4}-\d{2}-\d{2}` $name 1 }}{{ $date = index . 0 }}{{ end -}}
{{- $topic := replaceRE `^\d{4}-\d{2}-\d{2}-?` "" $name | default "Study session" -}}
---
title: {{ $topic | humanize }}
date: {{ $date }}
journey: ""            # journey folder, e.g. hsk1-workbook
section: ""            # path without number prefixes, e.g. hsk1-workbook/ni-hao/characters
hours: 1
resources: []
---
## Did
- 

## Learned
- 

## Stuck on
- 
