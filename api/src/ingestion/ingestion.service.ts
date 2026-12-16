import { BadRequestException, Injectable } from '@nestjs/common';
import * as mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

export type ContentFormat = 'text' | 'markdown' | 'html';

// Define una interfaz para el contenido extraído de los archivos, que incluye el nombre del archivo, el contenido y el formato del contenido.
export interface ExtractedContent {
  filename: string;
  content: string;
  format: ContentFormat;
}

@Injectable()
export class IngestionService {
  private extractFromTextOrMarkdown(
    file: Express.Multer.File,
    extension: string,
  ): ExtractedContent {
    const content = file.buffer.toString('utf-8');
    return {
      filename: file.originalname,
      content,
      format: extension === 'md' ? 'markdown' : 'text',
    };
  }

  private async extractFromDocx(
    file: Express.Multer.File,
  ): Promise<ExtractedContent> {
    try {
      const result = await mammoth.convertToHtml({ buffer: file.buffer });
      return {
        filename: file.originalname,
        content: result.value,
        format: 'html',
      };
    } catch (error) {
      throw new BadRequestException('Error extracting text from DOCX file', {
        cause: error,
      });
    }
  }

  private async extractFromPdf(
    file: Express.Multer.File,
  ): Promise<ExtractedContent> {
    // utiliza la librería pdf-parse para convertir el buffer del archivo PDF a texto y luego extrae el texto
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      if (result.text.trim() === '') {
        throw new BadRequestException(
          'PDF file is empty or contains no extractable text',
        );
      }
      return {
        filename: file.originalname,
        content: result.text,
        format: 'text',
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      // si ocurre un error durante la extracción del texto del PDF, lanza una excepción con un mensaje adecuado
      throw new BadRequestException('Error extracting text from PDF file');
    } finally {
      // libera los recursos del parser
      await parser.destroy();
    }
  }

  async extractText(file: Express.Multer.File): Promise<ExtractedContent> {
    // extrae el nombre del archivo y la extensión en un array (como campos aparte separados por el punto)
    // extrae unicamentre la extensión del archivo y la convierte a minúsculas
    const extension = file.originalname.split('.').pop()?.toLowerCase();

    // si no hay extensión, lanza una excepción
    if (!extension) {
      throw new BadRequestException('File must have an extension');
    }

    // dependiendo de la extensión, procesa el archivo y convierte los bytes a texto
    // retorna un objeto con el nombre del archivo y el texto extraído
    switch (extension) {
      case 'txt':
      case 'md': {
        return this.extractFromTextOrMarkdown(file, extension);
      }
      case 'docx': {
        return await this.extractFromDocx(file);
      }
      case 'pdf': {
        return await this.extractFromPdf(file);
      }
      default:
        throw new BadRequestException(`Unsupported file type: ${extension}`);
    }
  }
}
