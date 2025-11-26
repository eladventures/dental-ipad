describe('EMR - Patients', () => {
  describe('Archived Patients', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/archived-patients');
    });

    it('should load the archived patients page', () => {
      cy.url().should('include', '/settings/emr/archived-patients');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Patient Configuration', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/patient-configuration');
    });

    it('should load the patient configuration page', () => {
      cy.url().should('include', '/settings/emr/patient-configuration');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
