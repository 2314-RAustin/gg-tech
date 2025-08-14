/* eslint-disable prettier/prettier */
import type {
  ISnowflakeConfig,
  ISnowflakeOptions,
} from '@common/infrastructure/ids/configs/ids.config';
import type { IIdGenerator } from '@common/infrastructure/ids/interfaces/id-generator.interface';

// Twitter-like Snowflake implementation using BigInt
// 41 bits timestamp | 5 bits worker | 5 bits process | 12 bits sequence
export class SnowflakeGenerator implements IIdGenerator<ISnowflakeOptions> {
  private readonly epoch: number;
  private readonly workerId: number;
  private readonly processId: number;
  private sequence = 0;
  private lastTimestamp = -1;

  constructor(config?: ISnowflakeConfig) {
    this.epoch = config?.epoch ?? 1420070400000; // 2015-01-01
    this.workerId = (config?.workerId ?? 1) & 0b11111; // 0-31
    this.processId = (config?.processId ?? 1) & 0b11111; // 0-31
  }

  private currentTimestamp(): number {
    return Date.now();
  }

  private waitNextMillis(lastTs: number): number {
    let ts = this.currentTimestamp();
    while (ts <= lastTs) ts = this.currentTimestamp();
    return ts;
  }

  generate(_options?: ISnowflakeOptions): string {
    let timestamp = this.currentTimestamp();
    if (timestamp < this.lastTimestamp) {
      // clock moved backwards, wait until lastTimestamp
      timestamp = this.waitNextMillis(this.lastTimestamp);
    }

    if (timestamp === this.lastTimestamp) {
      this.sequence = (this.sequence + 1) & 0xfff; // 12 bits
      if (this.sequence === 0) {
        timestamp = this.waitNextMillis(this.lastTimestamp);
      }
    } else {
      this.sequence = 0;
    }

    this.lastTimestamp = timestamp;

    const timePart = (BigInt(timestamp - this.epoch) & ((1n << 41n) - 1n)) << 22n;
    const workerPart = (BigInt(this.workerId) & 0x1fn) << 17n;
    const processPart = (BigInt(this.processId) & 0x1fn) << 12n;
  const sequencePart = BigInt(this.sequence) & 0xfffn;
  return (timePart | workerPart | processPart | sequencePart).toString(10);
  }
}
