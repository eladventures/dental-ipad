/// <reference types="cypress" />

// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>;
      dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>;
      visit(
        originalFn: CommandOriginalFn,
        url: string,
        options: Partial<VisitOptions>,
      ): Chainable<Element>;
      login(): Chainable<void>;
    }
  }
}

Cypress.Commands.add('login', () => {
  const apiUrl = Cypress.env('API_URL') || 'http://localhost:7500';
  const email = Cypress.env('AUTH_EMAIL') || 'superadmin@test.com';
  const password = Cypress.env('AUTH_PASSWORD') || 'password';

  if (!apiUrl) {
    throw new Error('API_URL environment variable must be set');
  }
  if (!email || !password) {
    throw new Error('AUTH_EMAIL and AUTH_PASSWORD environment variables must be set');
  }

  cy.session([email, password], () => {
    cy.request({
      method: 'POST',
      url: `${apiUrl}/authentication`,
      body: { email, password },
    }).then(({ body }) => {
      window.localStorage.setItem('mycure_cms:sdk:tok', body.accessToken);
    });
  });
});

export {};
