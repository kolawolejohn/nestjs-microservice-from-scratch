import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UploadProductImageDto {
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @IsString()
  @IsNotEmpty()
  base64: string;

  @IsString()
  @IsNotEmpty()
  uploadedByUserId: string;
}

export class AttachToProductDto {
  @IsString()
  mediaId: string;

  @IsString()
  productId: string;

  @IsString()
  @IsOptional()
  attachedByUserId?: string;
}

export class DeleteProductMediaDto {
  @IsString()
  productId: string;
}
