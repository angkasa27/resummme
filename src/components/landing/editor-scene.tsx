"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import {
  ArrowDownWideNarrowIcon,
  ArrowLeftIcon,
  BoldIcon,
  BriefcaseBusinessIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileUpIcon,
  GripVerticalIcon,
  ImagePlusIcon,
  ItalicIcon,
  LayoutTemplateIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MailIcon,
  MapPinIcon,
  MinusIcon,
  PaletteIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  Redo2Icon,
  SparklesIcon,
  SquarePenIcon,
  SwatchBookIcon,
  TelescopeIcon,
  Trash2Icon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react";

import { createDefaultResumeDraft } from "@/features/resume-editor/domain/draft/create-default-resume-draft";
import {
  layoutLabel,
  resumeTemplateLayouts,
} from "@/features/resume-editor/domain/presentation/template-presets";
import {
  collectionSectionKeys,
  sectionLabels,
} from "@/features/resume-editor/domain/sections/section-metadata";
import { SectionIcon } from "@/features/resume-editor/editor/shared/section-icons";
import { renderDateRange } from "@/features/resume-editor/preview/helpers/date";
import { formatContactLink } from "@/features/resume-editor/preview/kit/format-contact-link";
import { brand } from "@/lib/brand";
import { playEditorScene } from "./editor-scene-play";
import s from "./editor-scene.module.css";

const draft = createDefaultResumeDraft();
const { profile, sections } = draft;
const work = sections.workExperience.items[0];
const skills = sections.skills.items[0];
const project = sections.projects.items[0];
const education = sections.education.items[0];
const certification = sections.certifications.items[0];
const sidebarSections = collectionSectionKeys
  .filter((key) => sections[key].visible)
  .sort((a, b) => sections[a].order - sections[b].order);
const galleryLayouts = resumeTemplateLayouts.slice(0, 16);
const [haze, peach] =
  resumeTemplateLayouts.find((l) => l.layoutId === "aurora")?.presets ?? [];

function swatch(style: { accent: string; secondary?: string }) {
  return style.secondary
    ? `linear-gradient(135deg, ${style.accent}, ${style.secondary})`
    : style.accent;
}

function Field({
  scene,
  icon,
  value = "",
  placeholder,
  off,
}: {
  scene?: string;
  icon?: React.ReactNode;
  value?: string;
  placeholder?: string;
  off?: boolean;
}) {
  return (
    <div className={`${s.field} ${off ? s.off : ""}`} data-scene={scene}>
      {icon}
      <span className={s.val}>{value}</span>
      <span className={s.caret} />
      <span className={s.ph}>{placeholder}</span>
    </div>
  );
}

function Toolbar({ count, aiScene }: { count?: string; aiScene?: string }) {
  return (
    <div className={s.tb}>
      <b><BoldIcon /></b>
      <b><ItalicIcon /></b>
      <b><UnderlineIcon /></b>
      <b><ListIcon /></b>
      <b><ListOrderedIcon /></b>
      <b className={s.ai} data-scene={aiScene}><SparklesIcon /></b>
      {count && <small>{count}</small>}
    </div>
  );
}

/**
 * The hero's looping editor demo: plain HTML/CSS shaped like the real editor,
 * played by `playEditorScene`. Decorative, so it is one labelled image to AT.
 */
export function EditorScene() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return playEditorScene(stage, s, { haze: haze.style, peach: peach.style });
  }, []);

  const vars = {
    "--resume-accent": haze.style.accent,
    "--resume-secondary": haze.style.secondary,
  } as CSSProperties;

  return (
    <div
      ref={stageRef}
      className={s.stage}
      role="img"
      aria-label={`The ${brand.name} editor: renaming the profile, adding a job, rewriting it with AI, reordering sections and switching templates.`}
    >
      <div className={s.frame} data-scene="frame">
        <div className={s.chrome}>
          <i />
          <i />
          <i />
          <span>{`${brand.url}/editor`.replace(/^https?:\/\//, "")}</span>
        </div>
        <div className={s.app}>
          <div className={s.bar}>
            <span className={s.logo}>{brand.name}</span>
            <div className={s.seg}>
              <b data-scene="undo"><Undo2Icon />Undo</b>
              <b data-scene="redo"><Redo2Icon />Redo</b>
            </div>
            <div className={s.dl}>
              <b><DownloadIcon />Download PDF</b>
              <b><ChevronDownIcon /></b>
            </div>
          </div>

          <nav className={s.rail}>
            <b className={s.on} data-scene="rail-edit"><SquarePenIcon /></b>
            <b data-scene="rail-design"><SwatchBookIcon /></b>
            <b><TelescopeIcon /></b>
          </nav>

          <aside className={s.side}>
            <div className={`${s.view} ${s.on}`} data-scene="v-list">
              <div className={s.pad}>
                <div className={`${s.gbtn} ${s.grad}`}><SparklesIcon />Extract from PDF</div>
                <div className={`${s.gbtn} ${s.outline}`}><FileUpIcon />Import JSON</div>
                <div className={s.hr} />
                <div className={s.row} data-scene="row-profile">
                  <span className={s.ico}><SectionIcon sectionKey="profile" /></span>Profile
                  <span className={s.end}><ChevronRightIcon /></span>
                </div>
                <div className={s.row}>
                  <span className={s.ico}><SectionIcon sectionKey="summary" /></span>{sectionLabels.summary}
                  <span className={s.end}><ChevronRightIcon /></span>
                </div>
                <div className={s.hr} />
                <div className={s.rows}>
                  {sidebarSections.map((key) => (
                    <div key={key} className={s.row} data-scene={`row-${key}`} data-section={key}>
                      <GripVerticalIcon className={s.grip} data-scene="grip" />
                      <span className={s.ico}><SectionIcon sectionKey={key} /></span>
                      {sectionLabels[key]}
                      <span className={s.badge} data-scene={`count-${key}`}>
                        {sections[key].items.length} {sections[key].items.length === 1 ? "item" : "items"}
                      </span>
                      <span className={s.end}><Trash2Icon /><ChevronRightIcon /></span>
                    </div>
                  ))}
                </div>
                <div className={`${s.gbtn} ${s.blue}`}><PlusIcon />Add section</div>
              </div>
            </div>

            <div className={s.view} data-scene="v-profile">
              <div className={s.head}><ArrowLeftIcon data-scene="back-profile" />Profile</div>
              <div className={`${s.pad} ${s.gap12}`}>
                <div className={s.photo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={profile.photo} alt="" />
                  <div>
                    <span className={s.chip}><ImagePlusIcon />Change photo</span>{" "}
                    <span className={`${s.chip} ${s.ghost}`}><Trash2Icon />Remove</span>
                    <small>Drag &amp; drop or click to upload. PNG, JPG, or WEBP up to 8 MB. Crop and zoom after choosing.</small>
                  </div>
                </div>
                <Field scene="f-name" value={profile.fullName} placeholder="Full name" />
                <Field icon={<BriefcaseBusinessIcon />} value={profile.headline} />
                <div className={s.two}>
                  <Field icon={<MapPinIcon />} value={profile.location} />
                  <Field icon={<PhoneIcon />} value={profile.phone} />
                </div>
                <Field icon={<MailIcon />} value={profile.email} />
                <div className={s.hr} />
                <b className={s.links}>Links</b>
                {profile.extraLinks.map((link) => (
                  <Field key={link.id} icon={<LinkIcon />} value={link.url} />
                ))}
                <div className={`${s.gbtn} ${s.blue}`}><PlusIcon />Add link</div>
              </div>
            </div>

            <div className={s.view} data-scene="v-work">
              <div className={s.head}>
                <ArrowLeftIcon data-scene="back-work" />
                {sectionLabels.workExperience}
                <PencilIcon />
                <span className={s.tools}>
                  <span className={s.chip}><ArrowDownWideNarrowIcon />Sort</span>
                  <span className={`${s.chip} ${s.red}`}><Trash2Icon />Remove</span>
                </span>
              </div>
              <div className={`${s.pad} ${s.gap12}`}>
                <div className={s.card} data-scene="card-1">
                  <div className={s.top}>
                    <GripVerticalIcon className={s.muted} />{work.companyName}
                    <span className={s.end}><Trash2Icon /><ChevronDownIcon className={s.chev} /></span>
                  </div>
                  <div className={s.fold}>
                    <div>
                      <div className={s.body}>
                        <Field value={work.companyName} />
                        <div className={s.two}>
                          <Field icon={<BriefcaseBusinessIcon />} value={work.position} />
                          <Field icon={<MapPinIcon />} value={work.location} />
                        </div>
                        <div className={s.two}>
                          <Field icon={<CalendarIcon />} value={work.startDate} />
                          <Field icon={<CalendarIcon />} value="Current" off />
                        </div>
                        <div className={`${s.toggle} ${s.on}`}><i />Mark this role as current</div>
                        <div className={s.rte}>
                          <Toolbar count="61w · 409c" />
                          <ul dangerouslySetInnerHTML={{ __html: work.description.replace(/^<ul>|<\/ul>$/g, "") }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={s.grow} data-scene="card-2">
                  <div>
                    <div className={s.card}>
                      <div className={s.top}>
                        <GripVerticalIcon className={s.muted} />
                        <span className={s.muted} data-scene="c2-title">New experience</span>
                        <span className={s.end}><Trash2Icon data-scene="del-job" /><ChevronDownIcon /></span>
                      </div>
                      <div className={s.body}>
                        <Field scene="f-company" placeholder="Company" />
                        <div className={s.two}>
                          <Field scene="f-role" icon={<BriefcaseBusinessIcon />} placeholder="Position" />
                          <Field icon={<MapPinIcon />} placeholder="Location" />
                        </div>
                        <div className={s.two}>
                          <Field scene="f-start" icon={<CalendarIcon />} placeholder="Start date" />
                          <Field scene="f-end" icon={<CalendarIcon />} placeholder="End date" />
                        </div>
                        <div className={s.toggle}><i />Mark this role as current</div>
                        <div className={s.rte}>
                          <Toolbar aiScene="ai" />
                          <ul data-scene="f-desc" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`${s.gbtn} ${s.blue}`} data-scene="add-exp"><PlusIcon />Add experience</div>
              </div>
            </div>

            <div className={s.view} data-scene="v-design">
              <div className={`${s.pad} ${s.gap12}`}>
                <div className={s.tabs}>
                  <b className={s.on}><LayoutTemplateIcon />Template</b>
                  <b><PaletteIcon />Customize</b>
                </div>
                <div className={s.filters}>
                  <b className={s.on}>All</b>
                  <b>ATS</b>
                  <b>Professional</b>
                  <b>Creative</b>
                </div>
                <div className={s.gallery} data-scene="gallery">
                  <div className={s.grid}>
                    {galleryLayouts.map(({ layoutId, presets }) => (
                      <figure key={layoutId} className={`${s.tpl} ${layoutId === "aurora" ? s.on : ""}`} data-scene={`tpl-${layoutId}`}>
                        <div className={s.thumb}>
                          <Image src={`/templates/${presets[0].id}.webp`} alt="" fill sizes="200px" loading="lazy" />
                          {layoutId === "aurora" && (
                            <Image src={`/templates/${peach.id}.webp`} alt="" fill sizes="200px" loading="lazy" className={s.hidden} data-scene="thumb-peach" />
                          )}
                        </div>
                        <figcaption>
                          <span>{layoutLabel(layoutId)}</span>
                          {presets.map((preset, i) => (
                            <i
                              key={preset.id}
                              className={`${s.sw} ${layoutId === "aurora" && i === 0 ? s.on : ""}`}
                              style={{ background: swatch(preset.style) }}
                              data-scene={`sw-${preset.id}`}
                            />
                          ))}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className={s.canvas}>
            <article className={s.paper} style={vars} data-scene="paper">
              <div className={s.hwrap} data-scene="p-head">
                <header className={s.band}>
                  <div className={s.shot}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={profile.photo} alt="" />
                  </div>
                  <div className={s.hbody}>
                    <h1 className={s.pname} data-scene="p-name">{profile.fullName}</h1>
                    <p className={s.headline}>{profile.headline}</p>
                    <ul className={s.cline}>
                      <li><MapPinIcon />{profile.location}</li>
                      <li><PhoneIcon /><span className={s.u}>{profile.phone}</span></li>
                      <li><MailIcon /><span className={s.u}>{profile.email}</span></li>
                    </ul>
                    <ul className={`${s.cline} ${s.pills}`}>
                      {profile.extraLinks.map((link) => (
                        <li key={link.id}><LinkIcon />{formatContactLink(link.url)}</li>
                      ))}
                    </ul>
                  </div>
                </header>
              </div>
              <div className={s.lbody} data-scene="lbody">
                <section className={s.sec}>
                  <h2>{sectionLabels.summary}</h2>
                  <div className={s.rich} dangerouslySetInnerHTML={{ __html: sections.summary.content }} />
                </section>
                <section className={s.sec} data-scene="p-workExperience">
                  <h2>{sectionLabels.workExperience}</h2>
                  <div className={s.items}>
                    <div className={s.item}>
                      <div>
                        <div className={s.ihead}>
                          <div>
                            <div className={s.ititle}>{work.position}</div>
                            <div className={s.isub}>{work.companyName}</div>
                          </div>
                          <div>
                            <div className={s.idate}>{renderDateRange(work.startDate, work.endDate)}</div>
                            <div className={s.idate}>{work.location}</div>
                          </div>
                        </div>
                        <div className={s.rich} dangerouslySetInnerHTML={{ __html: work.description }} />
                      </div>
                    </div>
                    <div className={`${s.item} ${s.new}`} data-scene="p-job">
                      <div>
                        <div className={s.ihead}>
                          <div>
                            <div className={s.ititle} data-scene="pj-role" />
                            <div className={s.isub} data-scene="pj-company" />
                          </div>
                          <div className={s.idate} data-scene="pj-date" />
                        </div>
                        <div className={s.rich}><ul data-scene="pj-desc" /></div>
                      </div>
                    </div>
                  </div>
                </section>
                <section className={s.sec} data-scene="p-skills">
                  <h2>{sectionLabels.skills}</h2>
                  <div>
                    <div className={s.ititle}>{skills.categoryName}</div>
                    <ul className={s.tags}>{skills.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                  </div>
                </section>
                <section className={s.sec}>
                  <h2>{sectionLabels.projects}</h2>
                  <div>
                    <div className={s.ihead}>
                      <div className={s.ititle}>{project.projectName} ↗</div>
                      <div className={s.idate}>{renderDateRange(project.startDate, project.endDate)}</div>
                    </div>
                    <div className={s.rich} dangerouslySetInnerHTML={{ __html: project.description }} />
                  </div>
                </section>
                <section className={s.sec}>
                  <h2>{sectionLabels.education}</h2>
                  <div>
                    <div className={s.ihead}>
                      <div>
                        <div className={s.ititle}>{education.degree}</div>
                        <div className={s.isub}>{education.name}</div>
                        <div className={s.isub}>GPA: {education.gpa}</div>
                      </div>
                      <div>
                        <div className={s.idate}>{renderDateRange(education.startDate, education.endDate)}</div>
                        <div className={s.idate}>{education.location}</div>
                      </div>
                    </div>
                    <div className={s.rich} dangerouslySetInnerHTML={{ __html: education.description }} />
                  </div>
                </section>
                <section className={s.sec}>
                  <h2>{sectionLabels.certifications}</h2>
                  <div className={s.ihead}>
                    <div>
                      <div className={s.ititle}>{certification.certificationName} ↗</div>
                      <div className={s.isub}>{certification.issuingOrganization}</div>
                    </div>
                    <div className={s.idate}>{certification.issuedDate}</div>
                  </div>
                </section>
              </div>
            </article>
            <div className={s.zoom}>
              <b><MinusIcon /></b>
              <span>100%</span>
              <b><PlusIcon /></b>
            </div>
          </main>
        </div>
        <div className={s.cursor} data-scene="cursor">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 3l7 17 2.5-7.5L21 10z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
