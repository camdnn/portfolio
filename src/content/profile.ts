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

// Approved wording (spec, Q17). Never add a phone number here.
export const PROFILE: Profile = {
  name: "Camden Mann",
  education: "Computer Science, Cal Poly San Luis Obispo · Graduating June 2028",
  seeking: "Seeking SWE and backend internships for summer 2028",
  email: "camden.mann0105@gmail.com",
  github: "https://github.com/camdnn",
  linkedin: "https://www.linkedin.com/in/camden-mann-461249328/",
  resume: "/camden-mann-resume.pdf",
};
