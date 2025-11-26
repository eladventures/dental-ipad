describe('EMR - Views', () => {
  const views = ['classic', 'pedia', 'soap', 'dental', 'procedure'];

  views.forEach(view => {
    describe(`${view.charAt(0).toUpperCase() + view.slice(1)} View`, () => {
      beforeEach(() => {
        cy.login();
        cy.visit(`/settings/emr/views/${view}`);
      });

      it(`should load the ${view} view page`, () => {
        cy.url().should('include', `/settings/emr/views/${view}`);
        cy.contains('404').should('not.exist');
        cy.contains("Looks like this page doesn't exist!").should('not.exist');
      });
    });
  });
});
