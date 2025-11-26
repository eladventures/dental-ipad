describe('Registration - Queues', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/queues');
  });

  it('should load the queues page', () => {
    cy.url().should('include', '/settings/registration/queues');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
