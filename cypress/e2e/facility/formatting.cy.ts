describe('Facility - Formatting', () => {
  describe('Localization', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/facility/formatting/localization');
    });

    it('should load the localization page', () => {
      cy.url().should('include', '/settings/facility/formatting/localization');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Print Headers', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/facility/formatting/print-headers');
    });

    it('should load the print headers page', () => {
      cy.url().should('include', '/settings/facility/formatting/print-headers');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
