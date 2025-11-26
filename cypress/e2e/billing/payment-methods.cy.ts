describe('Billing - Payment Methods', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/billing/payment-methods');
  });

  it('should load the payment methods page', () => {
    cy.url().should('include', '/settings/billing/payment-methods');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
