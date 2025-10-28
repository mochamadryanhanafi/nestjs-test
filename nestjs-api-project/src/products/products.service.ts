import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    private usersService: UsersService,
  ) {}

  async create(createProductDto: CreateProductDto, user: User): Promise<Product> {
    const foundUser = await this.usersService.findOne(user.username);
    const product = this.productsRepository.create(createProductDto);
    product.user = foundUser;
    return this.productsRepository.save(product);
  }

  async findAll(user: User): Promise<Product[]> {
    console.log('Finding products for user:', user);
    const products = await this.productsRepository.find({ where: { user: { id: user.id } } });
    console.log('Found products:', products);
    return products;
  }

  findOne(id: number, user: User): Promise<Product> {
    return this.productsRepository.findOne({ where: { id, user: { id: user.id } } });
  }

  async update(id: number, updateProductDto: UpdateProductDto, user: User): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id, user: { id: user.id } } });
    if (!product) {
      return null; // Or throw an error, depending on desired behavior
    }
    Object.assign(product, updateProductDto);
    return this.productsRepository.save(product);
  }

  async remove(id: number, user: User): Promise<void> {
    const product = await this.productsRepository.findOne({ where: { id, user: { id: user.id } } });
    if (product) {
      await this.productsRepository.remove(product);
    }
  }
}