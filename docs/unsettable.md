If field is undefined regardless if in the unsettableFields or not, then drop

If null or empty string && in unsettableFields, then create $unset[field] = 1

Else drop