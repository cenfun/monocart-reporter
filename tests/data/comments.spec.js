const { test, expect } = require('@playwright/test');
const Visitor = require('../../lib/visitor.js');

test.describe('custom fields in source comments', () => {

    // @owner QA

    test('loads comment fields before running custom visitors', async () => {
        const data = {};
        const visitor = {
            options: {
                customFieldsInComments: true
            },
            customCommonVisitor: (row) => {
                expect(row.owner).toBe('QA');
            }
        };

        const { file, line } = test.info();
        await Visitor.prototype.customVisitorsHandler.call(visitor, data, {
            location: {
                file, line
            }
        });
        expect(data).toEqual({
            owner: 'QA'
        });
    });

});
