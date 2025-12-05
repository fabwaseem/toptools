declare module "muhammara" {
  export class PDFRStreamForBuffer {
    constructor(buffer: Buffer);
  }

  export class PDFWStreamForBuffer {
    constructor();
    buffer: Buffer;
  }

  interface ModifyOptions {
    password?: string;
    userPassword?: string;
    ownerPassword?: string;
    userProtectionFlag?: number;
  }

  interface PDFWriter {
    end(): void;
  }

  export function createWriterToModify(
    inputStream: PDFRStreamForBuffer,
    outputStream: PDFWStreamForBuffer,
    options?: ModifyOptions
  ): PDFWriter;
}

