import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigSchema, Config, ConfigKey } from './config.schemas';

@Injectable()
export class ConfigAppService {
  private config: Config;

  constructor(private readonly configService: ConfigService) {
    this.initializeConfig();
  }

  /**
   * Valida y cachea todas las configuraciones al iniciar el módulo.
   * Esto garantiza que todas las variables de entorno sean válidas desde el inicio.
   */
  private initializeConfig() {
    const rawConfig: Record<string, unknown> = {};

    // Obtener todas las variables de entorno definidas en el schema
    const schemaKeys = Object.keys(ConfigSchema.shape);

    for (const key of schemaKeys) {
      rawConfig[key] = this.configService.get(key);
    }

    // Validar y parsear toda la configuración de una vez
    try {
      this.config = ConfigSchema.parse(rawConfig);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(`Configuration validation failed: ${errorMessage}`);
    }
  }

  /**
   * Obtiene una configuración con tipado fuerte y autocompletado.
   *
   * @example
   * const port = this.config.get('APP_PORT'); // number
   * const env = this.config.get('APP_ENV'); // 'development' | 'production' | 'test'
   * const host = this.config.get('DATABASE_HOST'); // string
   */
  get<K extends ConfigKey>(key: K): Config[K] {
    return this.config[key];
  }

  /**
   * Obtiene todas las configuraciones validadas.
   */
  getAll(): Config {
    return this.config;
  }

  /**
   * Verifica si una configuración tiene un valor definido (no undefined).
   */
  has(key: ConfigKey): boolean {
    return this.config[key] !== undefined;
  }
}
