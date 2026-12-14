import { BadRequestException, Injectable } from '@nestjs/common';
import * as mammoth from 'mammoth';

@Injectable()
export class IngestionService {
  async extractText(file: Express.Multer.File) {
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
        const content = file.buffer.toString('utf-8');
        return {
          filename: file.originalname,
          content,
          format: extension ? extension : 'txt',
        };
      }
      case 'docx': {
        try {
          // utiliza la librería mammoth para convertir el buffer del archivo DOCX a HTML y luego extrae el texto
          const result = await mammoth.convertToHtml({ buffer: file.buffer });
          return {
            filename: file.originalname,
            content: result.value,
            format: 'docx',
          };
        } catch (error) {
          throw new BadRequestException(
            'Error extracting text from DOCX file',
            { cause: error },
          );
        }
      }
      default:
        throw new BadRequestException(`Unsupported file type: ${extension}`);
    }
  }
}
