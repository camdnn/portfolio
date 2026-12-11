export type Profile = {
  name: string;
  /** School and graduation date, shown under the name on the landing section. */
  education: string;
  /** The roles the site owner is seeking. */
  seeking: string;
  email: string;
  github: string;
  linkedin: string;
  /** Site-relative URL of the resume PDF. */
  resume: string;
};

// Approved wording (spec, Revision 2026-12-10). Never add a phone number here.
export const PROFILE: Profile = {
  name: "Camden Mann",
  education: "Computer Science, Cal Poly San Luis Obispo · Graduating June 2027",
  seeking: "Seeking SWE and backend internships for Summer 2027",
  email: "camden.mann0105@gmail.com",
  github: "https://github.com/camdnn",
  linkedin: "https://www.linkedin.com/in/camden-mann-461249328/",
  resume: "/resume.pdf",
};
