# Myspa laptop screen assets

These four assets were processed from the screenshots supplied in the conversation with the built-in imagegen tool. They are AI-edited images, not lossless crops; small text and numbers can differ from the source. Replace them with original captured PNGs when exact UI reproduction is required.

| File | Content | Hero background |
| --- | --- | --- |
| `myspa-overview.png` | Overview dashboard | Spa |
| `myspa-service-cards.png` | Service-card list | Clinic |
| `myspa-service-report.png` | Services report | Salon |
| `myspa-appointments.png` | Appointment calendar | Nail |

The existing laptop image supplies the device frame. HTML/CSS places the processed screenshot over its display with `object-fit: contain`.

## Editing prompts

- Overview: Crop the central Myspa dashboard from the supplied overview screenshot. Remove global navigation, toolbar, activity sidebar and support footer. Keep the greeting, daily counters, revenue and payment panels, and appointment summaries. Preserve the supplied layout and wording; add no device frame or decorative content.
- Report: Crop the main content from the supplied services-report screenshot. Remove browser chrome, global navigation, toolbar and support footer. Keep the purple report header, metric cards, monthly revenue chart and ratio chart. Preserve the supplied UI and data without redesigning it.
- Service cards: Crop the table from the supplied service-card screenshot. Remove global navigation, toolbar, footer and chat bubble. Keep column headings, visible complete data rows and edit/delete controls. Preserve the supplied table content and styling; add no frame or annotations.
- Appointments: Crop the main content from the supplied appointments screenshot. Remove global navigation, toolbar, support footer, scrollbar and floating buttons. Keep the appointment heading, status filters, search, date navigation, view controls and visible calendar grid. Preserve the supplied layout and data without adding appointments or redesigning the UI. Exclude the separate staff-management screenshot.
