describe('Billing - Gift Certificates', () => {
  describe('Credit Type', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/gift-certs-credit');
    });

    it('should load the credit GC page', () => {
      cy.url().should('include', '/settings/billing/gift-certs-credit');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Discount Type', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/billing/gift-certs-discount');
    });

    it('should load the discount GC page', () => {
      cy.url().should('include', '/settings/billing/gift-certs-discount');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
