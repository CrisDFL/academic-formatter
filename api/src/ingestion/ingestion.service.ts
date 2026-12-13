import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class IngestionService {
  extractText(file: Express.Multer.File) {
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
        const text = file.buffer.toString('utf-8');
        return { filename: file.originalname, text };
      }
      default:
        throw new BadRequestException(`Unsupported file type: ${extension}`);
    }
  }
}
