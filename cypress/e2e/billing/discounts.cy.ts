describe('Billing - Discounts & Promos', () => {
  describe('Discounts', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/discounts');
    });

    it('should load the discounts page', () => {
      cy.url().should('include', '/settings/billing/discounts');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Promos', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/promos');
    });

    it('should load the promos page', () => {
      cy.url().should('include', '/settings/billing/promos');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
