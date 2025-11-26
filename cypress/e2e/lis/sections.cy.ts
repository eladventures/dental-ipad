describe('LIS - Sections', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/sections');
  });

  it('should load the sections page', () => {
    cy.url().should('include', '/settings/lis/sections');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
