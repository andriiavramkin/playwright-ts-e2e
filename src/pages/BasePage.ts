import { Page } from '@playwright/test';
import { Header } from './components/Header';

export abstract class BasePage {
  readonly header: Header;

  protected constructor(
    protected readonly page: Page,
    protected readonly path: string,
  ) {
    this.header = new Header(page);
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }
}
