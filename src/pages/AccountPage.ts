import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountPage extends BasePage {
  readonly pageTitle: Locator;

  constructor(page: Page) {
    super(page, '/account');
    this.pageTitle = page.getByTestId('page-title');
  }
}
