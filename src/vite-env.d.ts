/// <reference types="vite/client" />

// Model, image and lighting files are imported as URLs.
declare module '*.glb' {
  const fileUrl: string;
  export default fileUrl;
}

declare module '*.hdr' {
  const fileUrl: string;
  export default fileUrl;
}
