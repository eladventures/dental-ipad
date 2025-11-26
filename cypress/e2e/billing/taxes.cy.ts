describe('Billing - Taxes', () => {
  describe('Tax Types', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/tax-types');
    });

    it('should load the tax types page', () => {
      cy.url().should('include', '/settings/billing/tax-types');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Withholding Taxes', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/withholding-taxes');
    });

    it('should load the withholding taxes page', () => {
      cy.url().should('include', '/settings/billing/withholding-taxes');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
