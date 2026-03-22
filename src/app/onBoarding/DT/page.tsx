'use client'

import { AppCalendar, AppTextInput, AppUploadFile, AppFormWrapper } from '@app/components'
import { Button } from '@app/components/ui/button'
import React, { useState } from 'react'

export default function Page() {
    const [file20b, setFile20b] = useState<string | null | undefined>(null)
    const [licenseNumber20b, setLicenseNumber20b] = useState<string | undefined>()
    const [date20b, setDate20b] = useState<Date | undefined>()
    const [file21b, setFile21b] = useState<string | null |undefined>(null)
    const [licenseNumber21b, setLicenseNumber21b] = useState<string | undefined>()
    const [date21b, setDate21b] = useState<Date | undefined>()
    return (
        <AppFormWrapper>
            <div className="flex flex-col items-center w-full">
                <div className="text-2xl font-bold text-center w-full">
                    Firm Details
                </div>
                <div className="text-md text-disabled text-center w-full">
                    Below details we have fetched from your principal. Please verify, edit and Upload necessary documents
                </div>
            </div>
            <div className="pt-3 pl-5 pb-2">
                <h2 className="text-2xl font-semibold">Firm Details</h2>
            </div>

            {/* Firm Info */}
            <div className='pl-5'>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                        <p className="text-sm text-disabled">Firm name</p>
                        <p className="font-medium">ALOK MEDICAL AGENCY</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <div>
                            <p className="text-sm text-disabled">Email address</p>
                            <p className="font-medium">alokjaiswal80@gmail.com</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">Mobile number</p>
                        <p className="font-medium">9090808070</p>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">GST Number</p>
                        <p className="font-medium">09AMSPJ1192L1ZF</p>
                    </div>
                </div>

                {/* Firm Address */}
                <h2 className="text-2xl font-semibold pb-2 pt-5">Firm Address</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                        <p className="text-sm text-disabled">Address</p>
                        <p className="font-medium">Veer vinayak chowk</p>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">Pincode</p>
                        <p className="font-medium">271201</p>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">City</p>
                        <p className="font-medium">Balrampur</p>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">State</p>
                        <p className="font-medium">Gujrat</p>
                    </div>
                    <div>
                        <p className="text-sm text-disabled">Country</p>
                        <p className="font-medium">India</p>
                    </div>
                </div>
            </div>
            <div className="pt-5 pl-5 pb-2">
                <h2 className="text-2xl font-semibold">Upload License</h2>
            </div>
            <div className='pl-5'>
                <div className='text-sm font-semibold pb-2'>20B</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <AppUploadFile
                            placeholder="Upload"
                            fileName={file20b}
                            setFileName={setFile20b}
                        />
                    </div>
                    <div>
                        <AppTextInput
                            label="Drug License Number"
                            value={licenseNumber20b}
                            onChange={setLicenseNumber20b}
                            validation={{ required: true }}
                        />
                    </div>
                    <div>
                        <AppCalendar
                            placeholder="Expiry date"
                            date={date20b}
                            setDateAction={setDate20b}
                        />
                    </div>
                </div>
            </div>
            <div className='pl-5'>
                <div className='text-sm font-semibold pb-2 pt-2'>21B</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <AppUploadFile
                            placeholder="Upload"
                            fileName={file21b}
                            setFileName={setFile21b}
                        />
                    </div>
                    <div>
                        <AppTextInput
                            label="Drug License Number"
                            value={licenseNumber21b}
                            onChange={setLicenseNumber21b}
                            validation={{ required: true }}
                        />
                    </div>
                    <div>
                        <AppCalendar
                            placeholder="Expiry date"
                            date={date21b}
                            setDateAction={setDate21b}
                        />
                    </div>
                </div>
            </div>
            <div className="flex flex-col items-center w-full pt-5">
                <Button variant={'submit'}>Continue</Button>
            </div>
        </AppFormWrapper>
    )
}
