describe('EMR - Medicines', () => {
  describe('Medicines List', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/medicines');
    });

    it('should load the medicines page', () => {
      cy.url().should('include', '/settings/emr/medicines');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Favorites', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/medicines/favorites');
    });

    it('should load the favorites page', () => {
      cy.url().should('include', '/settings/emr/medicines/favorites');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
