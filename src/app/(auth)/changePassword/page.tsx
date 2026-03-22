'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LoginPageWrapper, AppTextInput } from '@app/components'
import { Assets } from '@app/components/assets'
import { Button } from '@app/components/ui/button'
import Image from 'next/image'
import { useResetPasswordMutation } from '@app/lib/services/api'
import Toaster from '@app/components/common/Toaster'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAppSelector } from '@app/lib/rtk/hooks'
import { detectUsernameType } from '@app/lib/utils'
import { getCookies, removeCookies } from '@app/app/actions/authActions'


const passwordSchema = yup.object().shape({
    newPassword: yup
        .string()
        .required('Password is required')
        .min(8, 'Must be at least 8 characters')
        .matches(/[A-Z]/, 'Must contain an uppercase letter')
        .matches(/[a-z]/, 'Must contain a lowercase letter')
        .matches(/[0-9]/, 'Must contain a number')
        .matches(/[@\-_.]/, 'Must contain a special character (@, -, _, .)')
        .test('no-spaces', 'No spaces allowed at start or end', (value) => value?.trim() === value),
    confirmPassword: yup
        .string()
        .required('Confirm Password is required')
        .oneOf([yup.ref('newPassword')], 'Passwords must match'),
})

type FormData = yup.InferType<typeof passwordSchema>

export default function Page() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const token = searchParams.get('token')
    const authState = useAppSelector((s) => s.auth);

    const [resetPasswordpApi, resetPasswordpRes] = useResetPasswordMutation()
    const [successChangePassword, setSuccessChangePassword] = useState(false)

    const {
        control,
        handleSubmit,
        watch,
    } = useForm<FormData>({
        resolver: yupResolver(passwordSchema),
        mode: 'onChange',
    })

    const newPassword = watch('newPassword')

    // ✅ Guideline state
    const [guidelines, setGuidelines] = useState<Record<string, boolean>>({})

    const redirectLogin = () => router.replace('/login')



    const onSubmit = async (data: FormData) => {
        const resetToken = await getCookies("resetToken");

        if (resetToken) {
            resetPasswordpApi({
                username: authState?.username || "",
                authChannel: authState?.authChannel || detectUsernameType(authState?.username || ""),
                newPassword: data.newPassword,
                resetToken: resetToken
            })
        }
    }
    useEffect(() => {
        if (!authState.username) {
            router.replace("/login")
        }
    }, [])

    useEffect(() => {
        if (!newPassword) {
            setGuidelines({})
            return
        }

        passwordSchema
            .validateAt('newPassword', { newPassword }, { abortEarly: false })
            .then(() => {
                setGuidelines({
                    length: true,
                    upperLowerNumber: true,
                    specialChar: true,
                    noSpaces: true,
                })
            })
            .catch((err) => {
                const errors = err.errors as string[]
                setGuidelines({
                    length: !errors.some((e) => e.includes('8 characters')),
                    upperLowerNumber: !errors.some(
                        (e) =>
                            e.includes('uppercase') ||
                            e.includes('lowercase') ||
                            e.includes('number')
                    ),
                    specialChar: !errors.some((e) => e.includes('special character')),
                    noSpaces: !errors.some((e) => e.includes('spaces')),
                })
            })
    }, [newPassword])

    useEffect(() => {
        if (resetPasswordpRes.isSuccess) {
            removeCookies("resetToken")
            setSuccessChangePassword(true)
            redirectLogin()
        }
        else if (resetPasswordpRes?.isError) {
            const msg = (resetPasswordpRes.error as any)?.data?.message;
            Toaster({
                type: "danger",
                title: "Password Change Failed!",
                description: String(msg) ?? "Something went Wrong!",
                duration: 10000,
            });
        }
    }, [resetPasswordpRes]);

    return (
        <LoginPageWrapper>
            {!successChangePassword ? (
                <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
                    {/* Left Panel */}
                    <div className="hidden lg:block bg-loginPage h-full">
                        <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
                            <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
                                Hello, Mate<br /> SunPharma here
                            </h2>
                            <div className="w-32 h-32 lg:w-40 lg:h-40 relative my-10">
                                <Image
                                    src="/ResetPassword.svg"
                                    alt="Pharmacy Illustration"
                                    layout="fill"
                                    objectFit="contain"
                                    priority
                                />
                            </div>
                            <p className="text-center text-sm md:text-base lg:text-xl leading-relaxed">
                                {token ? (
                                    <>
                                        Create your New Password <br />
                                        to continue
                                    </>
                                ) : (
                                    <>
                                        Forgot your Username/password? <br />
                                        Don’t worry, we have got <br />
                                        you covered
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div className="flex flex-col px-4 py-6 md:px-6 lg:p-8">
                        {/* Header Row */}
                        <div className="flex items-center justify-between w-full mb-6">
                            <div className="flex-1 flex justify-start">
                                <div onClick={redirectLogin} className="cursor-pointer">
                                    <Assets.LeftIconWithCircle height={32} width={32} />
                                </div>
                            </div>
                            <div className="flex-1 flex justify-center">
                                <Assets.SunLogo height={120} width={120} />
                            </div>
                            <div className="flex-1" />
                        </div>

                        {/* Form */}
                        <div className="flex-1 flex flex-col items-center justify-center space-y-5">
                            <h2 className="text-xl md:text-2xl font-semibold mb-3">
                                {token ? <>Create New Password</> : <>Set New Password</>}
                            </h2>

                            <div className="w-full max-w-sm space-y-4">
                                <AppTextInput
                                    label="New Password"
                                    type="password"
                                    left={<Assets.Lock />}
                                    control={control}
                                    name="newPassword"
                                    validation={{ required: true }}
                                    config={{ specialChars: true }}
                                />

                                <AppTextInput
                                    label="Confirm New Password"
                                    type="password"
                                    left={<Assets.Lock />}
                                    control={control}
                                    name="confirmPassword"
                                    validation={{ required: true }}
                                    config={{ specialChars: true }}
                                />
                            </div>

                            {/* Password Guidelines using yup results */}
                            <div className="w-full text-sm space-y-1">
                                <div className="text-foreground">Your password must contain</div>
                                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                                    {guidelines.length ? (
                                        <Assets.CheckCircle height={16} width={16} className="text-success" />
                                    ) : (
                                        <Assets.Cancel height={16} width={16} />
                                    )}
                                    At least 8 letters
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                                    {guidelines.upperLowerNumber ? (
                                        <Assets.CheckCircle height={16} width={16} className="text-success" />
                                    ) : (
                                        <Assets.Cancel height={16} width={16} />
                                    )}
                                    A number, an uppercase & a lowercase letter
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                                    {guidelines.specialChar ? (
                                        <Assets.CheckCircle height={16} width={16} className="text-success" />
                                    ) : (
                                        <Assets.Cancel height={16} width={16} />
                                    )}
                                    At least one special character (For ex: @, -, _, .)
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                                    {guidelines.noSpaces ? (
                                        <Assets.CheckCircle height={16} width={16} className="text-success" />
                                    ) : (
                                        <Assets.Cancel height={16} width={16} />
                                    )}
                                    No space at the start or end
                                </div>
                            </div>

                            <Button
                                type="submit"
                                variant="submit"
                                className="w-full py-2 rounded-md transition mt-4"
                                onClick={handleSubmit(onSubmit)}
                                disabled={resetPasswordpRes?.isLoading}
                            >
                                {resetPasswordpRes?.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                // Success View
                <div className="min-h-screen flex items-center justify-center bg-[url('/pattern-bg.png')] bg-cover px-4">
                    <div className="bg-white w-full max-w-xl sm:max-w-2xl rounded-3xl px-6 sm:px-12 py-10 text-center min-h-[75vh]">
                        <div className="flex flex-col items-center space-y-8">
                            <Assets.SunLogo height={120} width={120} />
                            <Assets.SuccessCheck />
                            <div>
                                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">
                                    Password Updated!
                                </h2>
                                <p className="text-sm sm:text-base text-disabled">
                                    You can login with updated <br /> password now!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </LoginPageWrapper>
    )
}
