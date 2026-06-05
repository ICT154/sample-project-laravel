<div id="step-11">
    <h2 class="StepTitle">Step 1</h2>

    <span class="section">Company Profile</span>

    {{-- Name --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_name">Company Name <span class="required">*</span></label>
        <div class="col-md-7">
            <input type="text" name="company_name" id="company_name" required class="form-control col-md-7"
                placeholder="Enter company name">
        </div>
    </div>

    {{-- Address --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_address">Address</label>
        <div class="col-md-7">
            <input type="text" name="company_address" id="company_address" class="form-control col-md-7"
                placeholder="Enter company address">
        </div>
    </div>

    {{-- Phone Number --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_phone_number">Phone Number</label>
        <div class="col-md-7">
            <input type="text" name="company_phone_number" id="company_phone_number" class="form-control col-md-7"
                placeholder="Enter phone number">
        </div>
    </div>

    {{-- Email --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_email">Email</label>
        <div class="col-md-7">
            <input type="email" name="company_email" id="company_email" class="form-control col-md-7"
                placeholder="Enter email">
        </div>
    </div>

    {{-- NPWP --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_tax_identification_number">Tax Identification
            Number</label>
        <div class="col-md-7">
            <input type="text" name="company_tax_identification_number" id="company_tax_identification_number"
                class="form-control col-md-7" placeholder="Enter tax identification number">
        </div>
    </div>

    {{-- Logo Upload --}}
    <div class="form-group row">
        <label class="control-label col-md-2" for="company_logo">Logo</label>
        <div class="col-md-7">
            <input type="file" name="company_logo" id="company_logo" class="form-control col-md-7">
        </div>
    </div>
</div>
