import { createUploadthing } from "uploadthing/next"

const f = createUploadthing()

export const uploadRouter = {
  imageUploader: f({ image: { maxFileSize: "4MB" } }).onUploadComplete(
    async ({ file }) => {
      return { url: file.url }
    }
  ),
}

export type OurUploadRouter = typeof uploadRouter
