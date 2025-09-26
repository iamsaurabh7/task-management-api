import { Model, FilterQuery, UpdateQuery, QueryOptions, Document } from 'mongoose';

export abstract class BaseRepository<T extends Document> {
  constructor(protected readonly model: Model<T>) {}

  async create(createDto: Partial<T>): Promise<T> {
    const createdDocument = new this.model(createDto);
    return createdDocument.save();
  }

  async findOne(filterQuery: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(filterQuery).exec();
  }

  async findById(id: string): Promise<T | null> {
    return this.model.findById(id).exec();
  }

  async find(filterQuery: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(filterQuery).exec();
  }

  async findWithPagination(
    filterQuery: FilterQuery<T> = {},
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc'
  ): Promise<{ data: T[]; total: number }> {
    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      this.model
        .find(filterQuery)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.model.countDocuments(filterQuery).exec(),
    ]);

    return { data, total };
  }

  async update(
    filterQuery: FilterQuery<T>,
    updateQuery: UpdateQuery<T>
  ): Promise<T | null> {
    return this.model
      .findOneAndUpdate(filterQuery, updateQuery, { new: true })
      .exec();
  }

  async updateMany(
    filterQuery: FilterQuery<T>,
    updateQuery: UpdateQuery<T>
  ): Promise<any> {
    return this.model.updateMany(filterQuery, updateQuery).exec();
  }

  async delete(filterQuery: FilterQuery<T>): Promise<T | null> {
    return this.model.findOneAndDelete(filterQuery).exec();
  }

  async deleteMany(filterQuery: FilterQuery<T>): Promise<any> {
    return this.model.deleteMany(filterQuery).exec();
  }

  async count(filterQuery: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filterQuery).exec();
  }

  async exists(filterQuery: FilterQuery<T>): Promise<boolean> {
    const count = await this.model.countDocuments(filterQuery).exec();
    return count > 0;
  }

  async aggregate(pipeline: any[]): Promise<any[]> {
    return this.model.aggregate(pipeline).exec();
  }
}