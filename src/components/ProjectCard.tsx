import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Image as ImageIcon, MapPin } from "lucide-react";
import type { Project } from "@/lib/content";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const projectTone = {
  orange: "work-showcase-card--orange",
  gray: "work-showcase-card--gray",
  purple: "work-showcase-card--purple",
  green: "work-showcase-card--green",
  blue: "work-showcase-card--blue",
};

export function ProjectCard({ project }: { project: Project }) {
  const cardImages = project.cardImages ?? project.images;
  const [open, setOpen] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);
  const [smallImageIndex, setSmallImageIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  const openProjectImages = () => {
    setActiveImageIndex(0);
    setImagesOpen(true);
  };

  useEffect(() => {
    if (cardImages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setInterval(() => {
      setSmallImageIndex((index) => (index + 1) % cardImages.length);
    }, 3800);
    return () => window.clearInterval(interval);
  }, [cardImages]);

  const showPreviousImage = () => setActiveImageIndex((index) => (index - 1 + project.images.length) % project.images.length);
  const showNextImage = () => setActiveImageIndex((index) => (index + 1) % project.images.length);
  const startImageSwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    swipeStartX.current = event.clientX;
  };
  const finishImageSwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const swipeDistance = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (swipeDistance < -48) showNextImage();
    else if (swipeDistance > 48) showPreviousImage();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <div className={`work-showcase-card ${projectTone[project.gradient]}`}>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={`View details for ${project.title}${project.location ? `, ${project.location}` : ""}`}
              className="work-showcase-card-trigger"
            >
              <span className="work-showcase-watermark" aria-hidden="true">
                <span>{project.title}</span>
                <span>{project.title}</span>
                <span>{project.title}</span>
              </span>
              <img
                key={`${project.title}-${smallImageIndex}`}
                src={cardImages[smallImageIndex % cardImages.length]}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width={1024}
                height={640}
                className="work-showcase-image"
              />
              <span className="work-showcase-shade" aria-hidden="true" />
              <span className="work-showcase-project-tag">View<br />Project</span>
              <span className="work-showcase-category">{project.cat}</span>
              <span className="work-showcase-caption">
                <span className="min-w-0">
                  <span className="work-showcase-title-highlight truncate font-display text-2xl font-black uppercase leading-tight sm:text-3xl md:text-4xl">{project.title}</span>
                  <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-white/80 sm:text-base">
                    {project.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0" />{project.location}</span>}
                    {(project.yearLabel || project.year) && <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 shrink-0" />{project.yearLabel ?? project.year}</span>}
                  </span>
                </span>
                {project.highlight && <span className="work-showcase-highlight">{project.highlight}</span>}
              </span>
            </button>
          </DialogTrigger>

          <button
            type="button"
            className="work-showcase-view-photos"
            aria-label={`View all ${project.images.length} photos for ${project.title}`}
            onClick={openProjectImages}
          >
            <ImageIcon className="h-4 w-4 shrink-0" />
            <span>View all photos</span>
            <span className="work-showcase-photo-total">({project.images.length})</span>
          </button>
        </div>

        <DialogContent className="max-h-[92vh] max-w-5xl gap-0 overflow-y-auto p-0">
          <div className={`project-detail-hero ${projectTone[project.gradient]}`}>
            <img src={project.img} alt="" aria-hidden="true" className="project-detail-image" />
            <span className="project-detail-shade" aria-hidden="true" />
            <span className="project-detail-watermark" aria-hidden="true">{project.title}</span>
            <DialogHeader className="project-detail-heading text-left">
              <span className="project-detail-category">{project.cat}</span>
              <DialogTitle className="pr-10 text-3xl font-black uppercase text-white sm:text-4xl">{project.title}</DialogTitle>
              <DialogDescription className="max-w-2xl text-base leading-relaxed text-white/85">
                {project.description ?? `Electrical works completed at ${project.title}.`}
              </DialogDescription>
              {(project.location || project.year || project.yearLabel) && (
                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm font-semibold text-white/90">
                  {project.location && <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" />{project.location}</span>}
                  {(project.yearLabel || project.year) && <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" />{project.yearLabel ?? `Completed ${project.year}`}</span>}
                </div>
              )}
            </DialogHeader>
          </div>

          <div className="bg-background p-6 sm:p-8">
            {project.locations && (
              <div className="mt-6">
                <h3 className="font-display text-lg font-black uppercase">{project.locationsHeading ?? "Project locations"}</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {project.locations.map((site) => (
                    <div key={`${site.name}-${site.location}`} className="rounded-xl border bg-card p-4">
                      <p className="font-bold">{site.name}</p>
                      <div className="mt-2 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0 text-primary" />{site.location}</span>
                        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 shrink-0 text-primary" />{site.year}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={project.locations ? "mt-6" : "mt-0"}>
              <Button type="button" variant="outline" onClick={openProjectImages}>
                <ImageIcon className="h-4 w-4" /> View {project.images.length === 1 ? "image" : "images"} ({project.images.length})
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={imagesOpen} onOpenChange={setImagesOpen}>
        <DialogContent className="project-image-dialog max-h-[92vh] max-w-6xl gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none">
            <DialogHeader className="sr-only">
              <DialogTitle>{project.title} images</DialogTitle>
              <DialogDescription>Use the arrows or swipe to browse {project.images.length} images for {project.title}.</DialogDescription>
            </DialogHeader>
            <div
              className={`project-image-viewer ${projectTone[project.gradient]}`}
              onPointerDown={startImageSwipe}
              onPointerUp={finishImageSwipe}
              onPointerCancel={() => { swipeStartX.current = null; }}
            >
              <span className="project-image-watermark" aria-hidden="true">{project.title}</span>
              <span className="project-image-auto-label">{project.images.length > 1 ? "Swipe or use arrows to browse" : "Project image"}</span>
              <img
                key={`${project.title}-${activeImageIndex}`}
                src={project.images[activeImageIndex]}
                alt={`${project.title} image ${activeImageIndex + 1} of ${project.images.length}`}
                className="project-image-active"
              />
              <span className="project-image-shade" aria-hidden="true" />
              {project.images.length > 1 && (
                <>
                  <button type="button" className="project-image-nav project-image-nav--previous" onClick={showPreviousImage} aria-label="Show previous image"><ArrowLeft /></button>
                  <button type="button" className="project-image-nav project-image-nav--next" onClick={showNextImage} aria-label="Show next image"><ArrowRight /></button>
                </>
              )}
              <div className="project-image-caption">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-widest text-white/70">{project.cat}</span>
                  <span className="mt-1 block font-display text-2xl font-black uppercase sm:text-3xl">{project.title}</span>
                  {project.location && <span className="mt-1 block text-sm font-semibold text-white/80">{project.location}</span>}
                </div>
                <div className="project-image-pagination">
                  <span className="mr-3 text-sm font-bold">{activeImageIndex + 1} / {project.images.length}</span>
                  {project.images.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`project-image-dot ${index === activeImageIndex ? "project-image-dot--active" : ""}`}
                      aria-label={`Show image ${index + 1}`}
                      aria-pressed={index === activeImageIndex}
                      onClick={() => setActiveImageIndex(index)}
                    />
                  ))}
                </div>
              </div>
            </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
