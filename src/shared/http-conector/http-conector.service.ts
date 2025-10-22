import { Injectable, Scope } from '@nestjs/common';
import { ErrorAppService } from '@shared/error/error-app.service';
import { LoggerService } from '@shared/logger/logger.service';
import axios, { AxiosInstance, AxiosError } from 'axios';

export type HttpConnectorConfig = {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
};

@Injectable({ scope: Scope.TRANSIENT })
export class HttpConnectorService {
  private readonly axiosInstance: AxiosInstance = axios.create();

  constructor(
    private readonly logger: LoggerService,
    private readonly error: ErrorAppService,
  ) {
    this.logger.setContext(HttpConnectorService.name);
  }

  configureInstance(config: HttpConnectorConfig) {
    this.axiosInstance.defaults.baseURL = config.baseURL || '';
    this.axiosInstance.defaults.timeout = config.timeout || 5000;
    if (config.headers) {
      for (const [key, value] of Object.entries(config.headers)) {
        this.axiosInstance.defaults.headers[key] = value;
      }
    }
  }

  private handleError(err: any, url: string, method: string): never {
    if (err instanceof AxiosError) {
      const status = err.response?.status;
      const data = err.response?.data;
      this.logger.error(err, { url, method, status, data });
      this.error.throw(
        'EXTERNAL_SERVICE_ERROR',
        `HTTP ${method} request failed with status ${status}`,
        { url, method, status, data },
        err,
      );
    } else {
      this.logger.error(err, { url, method });
      this.error.throw(
        'EXTERNAL_SERVICE_ERROR',
        `HTTP ${method} request failed`,
        { url, method },
        err,
      );
    }
  }

  private getInstance(config?: HttpConnectorConfig): AxiosInstance {
    if (config) {
      return axios.create({
        ...this.axiosInstance.defaults,
        ...config,
      });
    }
    return this.axiosInstance;
  }

  async post<T, R>(
    url: string,
    data: T,
    config?: HttpConnectorConfig,
  ): Promise<R> {
    const instance = this.getInstance(config);
    try {
      const response = await instance.post<R>(url, data);
      return response.data;
    } catch (err) {
      this.handleError(err, url, 'POST');
    }
  }

  async get<R>(url: string, config?: HttpConnectorConfig): Promise<R> {
    const instance = this.getInstance(config);
    try {
      const response = await instance.get<R>(url);
      return response.data;
    } catch (err) {
      this.handleError(err, url, 'GET');
    }
  }

  async put<T, R>(
    url: string,
    data: T,
    config?: HttpConnectorConfig,
  ): Promise<R> {
    const instance = this.getInstance(config);
    try {
      const response = await instance.put<R>(url, data);
      return response.data;
    } catch (err) {
      this.handleError(err, url, 'PUT');
    }
  }

  async delete<R>(url: string, config?: HttpConnectorConfig): Promise<R> {
    const instance = this.getInstance(config);
    try {
      const response = await instance.delete<R>(url);
      return response.data;
    } catch (err) {
      this.handleError(err, url, 'DELETE');
    }
  }

  async patch<T, R>(
    url: string,
    data: T,
    config?: HttpConnectorConfig,
  ): Promise<R> {
    const instance = this.getInstance(config);
    try {
      const response = await instance.patch<R>(url, data);
      return response.data;
    } catch (err) {
      this.handleError(err, url, 'PATCH');
    }
  }
}
