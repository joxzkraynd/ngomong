"use client"
 
import * as React from "react"
import {
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
} from "@/components/ui/item"

export interface Project {
  id: string
  name: string
  updatedAt: string
  language: string
  voice: string
  characterCount: number
  content?: string
}

interface ProjectCardProps {
  project: Project
  onDelete?: (id: string) => void
  onRename?: (id: string) => void
  onDuplicate?: (id: string) => void
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Item variant="outline">
      <ItemContent>
        <ItemTitle>{project.name}</ItemTitle>
        <ItemDescription>Empty project description</ItemDescription>
      </ItemContent>
    </Item>
  )
}
