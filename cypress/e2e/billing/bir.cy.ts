describe('Billing - BIR', () => {
  describe('BIR Settings', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/accreditations/bir');
    });

    it('should load the BIR settings page', () => {
      cy.url().should('include', '/settings/billing/accreditations/bir');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('BIR Machines', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/accreditations/bir/machines');
    });

    it('should load the BIR machines page', () => {
      cy.url().should('include', '/settings/billing/accreditations/bir/machines');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
