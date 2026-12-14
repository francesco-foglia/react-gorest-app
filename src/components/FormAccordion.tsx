import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import type { ReactNode } from 'react'

export function FormAccordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Accordion disableGutters>
      <AccordionSummary>
        <span className="pt-0.5">{title}</span>
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  )
}
