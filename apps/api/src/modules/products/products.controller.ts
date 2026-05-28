import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { ProductsService } from './products.service.js';

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  category: z.string().min(2),
  description: z.string().optional().nullable(),
  unit: z.string().min(1),
  packageQuantity: z.coerce.number().int().positive(),
  costPrice: z.coerce.number().nonnegative(),
  salePrice: z.coerce.number().nonnegative(),
  minimumStock: z.coerce.number().int().nonnegative(),
  active: z.boolean().default(true),
  imageUrl: z.string().url().optional().nullable(),
});

const productPatchSchema = productSchema.partial();

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@Query() query: Record<string, string>) {
    return this.productsService.list(query);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR')
  @UsePipes(new ZodValidationPipe(productSchema))
  create(@Body() body: z.infer<typeof productSchema>) {
    return this.productsService.create(body);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR')
  @UsePipes(new ZodValidationPipe(productPatchSchema))
  update(@Param('id') id: string, @Body() body: z.infer<typeof productPatchSchema>) {
    return this.productsService.update(id, body);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
