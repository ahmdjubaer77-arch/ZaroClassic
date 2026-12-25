import {
  ArrowRight,
  Camera,
  Check,
  Clock3,
  Heart,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Package,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Input } from '../components/ui/Input'
import { useCustomerWishlist } from '../context/useCustomerWishlist'
import {
  cancelCustomerOrder,
  changeCustomerPassword,
  CustomerApiError,
  getCustomerOrders,
  getCustomerProfile,
  getCustomerWishlist,
  logoutCustomer,
  removeCustomerProfileImage,
  removeCustomerWishlistItem,
  updateCustomerProfile,
  uploadCustomerProfileImage,
  type CustomerAddress,
  type CustomerOrder,
  type CustomerProfile,
  type CustomerWishlistProduct,
} from '../lib/customerApi'

type AccountSection = 'profile' | 'orders' | 'addresses' | 'wishlist' | 'settings'

type ProfileForm = {
  name: string
  email: string
  phone: string
  addresses: CustomerAddress[]
}

type SelectedImage = {
  file: File
  previewUrl: string
}

const sections: Array<{
  id: AccountSection
  label: string
  icon: typeof UserRound
}> = [
  { id: 'profile', label: 'My Profile', icon: UserRound },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'settings', label: 'Account Settings', icon: Settings2 },
]

const sectionContent: Record<AccountSection, { title: string; description: string }> = {
  profile: {
    title: 'My Profile',
    description: 'Keep your personal details and account information up to date.',
  },
  orders: {
    title: 'My Orders',
    description: 'Review your purchases and keep track of delivery progress.',
  },
  addresses: {
    title: 'Addresses',
    description: 'Save and manage the delivery addresses for your orders.',
  },
  wishlist: {
    title: 'Wishlist',
    description: 'The pieces you have saved for later.',
  },
  settings: {
    title: 'Account Settings',
    description: 'Manage your sign-in details and account security.',
  },
}

function profileForm(profile: CustomerProfile): ProfileForm {
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    addresses: profile.addresses.map((address) => ({ ...address })),
  }
}

function newAddress(name: string, phone: string, isDefault: boolean): CustomerAddress {
  return {
    label: 'Home',
    recipientName: name,
    phone,
    line1: '',
    line2: '',
    city: '',
    region: '',
    postalCode: '',
    country: 'Bangladesh',
    isDefault,
  }
}

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString('en-BD')}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function statusLabel(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function isAccountSection(value: string | null): value is AccountSection {
  return sections.some((section) => section.id === value)
}

export function CustomerAccountPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedSection = searchParams.get('section')
  const activeSection = isAccountSection(requestedSection)
    ? requestedSection
    : 'profile'
  const [profile, setProfile] = useState<CustomerProfile | null>(null)
  const [form, setForm] = useState<ProfileForm>({
    name: '',
    email: '',
    phone: '',
    addresses: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSignedOut, setIsSignedOut] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isRemovingImage, setIsRemovingImage] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [imageError, setImageError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [imageSelection, setImageSelection] = useState<SelectedImage | null>(null)
  const [reloadVersion, setReloadVersion] = useState(0)
  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(activeSection === 'orders')
  const [ordersError, setOrdersError] = useState('')
  const [wishlistProducts, setWishlistProducts] = useState<CustomerWishlistProduct[]>([])
  const [wishlistLoading, setWishlistLoading] = useState(activeSection === 'wishlist')
  const [wishlistError, setWishlistError] = useState('')
  const [busyOrder, setBusyOrder] = useState('')
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const imagePreview = imageSelection?.previewUrl ?? ''
  const { refreshWishlist } = useCustomerWishlist()
  const currentSectionContent = sectionContent[activeSection]

  useEffect(() => {
    let active = true
    getCustomerProfile()
      .then((customer) => {
        if (!active) return
        setProfile(customer)
        setForm(profileForm(customer))
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof CustomerApiError && error.status === 401) {
          setIsSignedOut(true)
          return
        }
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Could not load your account information.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadVersion])

  useEffect(() => {
    const selected = imageSelection
    return () => {
      if (selected) URL.revokeObjectURL(selected.previewUrl)
    }
  }, [imageSelection])

  useEffect(() => {
    if (activeSection !== 'orders') return
    let active = true
    getCustomerOrders()
      .then((customerOrders) => {
        if (active) setOrders(customerOrders)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof CustomerApiError && error.status === 401) {
          setIsSignedOut(true)
        } else {
          setOrdersError(
            error instanceof Error ? error.message : 'Could not load your orders.',
          )
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false)
      })
    return () => {
      active = false
    }
  }, [activeSection])

  useEffect(() => {
    if (activeSection !== 'wishlist') return
    let active = true
    getCustomerWishlist()
      .then((products) => {
        if (active) setWishlistProducts(products)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof CustomerApiError && error.status === 401) {
          setIsSignedOut(true)
        } else {
          setWishlistError(
            error instanceof Error ? error.message : 'Could not load your wishlist.',
          )
        }
      })
      .finally(() => {
        if (active) setWishlistLoading(false)
      })
    return () => {
      active = false
    }
  }, [activeSection])

  function selectSection(section: AccountSection) {
    if (section === 'orders') setOrdersLoading(true)
    if (section === 'wishlist') setWishlistLoading(true)
    setSearchParams({ section }, { preventScrollReset: true })
    setNotice('')
    setSaveError('')
    setActionError('')
    setOrdersError('')
    setWishlistError('')
  }

  function updateAddress(index: number, patch: Partial<CustomerAddress>) {
    setForm((current) => ({
      ...current,
      addresses: current.addresses.map((address, itemIndex) =>
        itemIndex === index ? { ...address, ...patch } : address,
      ),
    }))
  }

  function updatePersonalField(field: 'name' | 'email' | 'phone', value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function addAddress() {
    if (form.addresses.length >= 20) return
    setForm((current) => ({
      ...current,
      addresses: [
        ...current.addresses,
        newAddress(current.name, current.phone, current.addresses.length === 0),
      ],
    }))
  }

  function removeAddress(index: number) {
    setForm((current) => {
      const addresses = current.addresses.filter((_, itemIndex) => itemIndex !== index)
      if (addresses.length && !addresses.some((address) => address.isDefault)) {
        addresses[0] = { ...addresses[0], isDefault: true }
      }
      return { ...current, addresses }
    })
  }

  function selectProfileImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    setImageError('')
    setNotice('')
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Choose an image smaller than 5 MB.')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Choose a JPEG, PNG, or WebP image.')
      return
    }
    setImageSelection({ file, previewUrl: URL.createObjectURL(file) })
  }

  function retryProfileLoad() {
    setLoadError('')
    setIsLoading(true)
    setReloadVersion((version) => version + 1)
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setIsSaving(true)
    setSaveError('')
    setNotice('')
    try {
      const updated = await updateCustomerProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        addresses: form.addresses,
      })
      setProfile(updated)
      setForm(profileForm(updated))
      setNotice(activeSection === 'addresses' ? 'Your addresses were saved.' : 'Your profile was updated.')
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Your account details could not be updated.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadImage() {
    if (!imageSelection || isUploading) return
    setIsUploading(true)
    setImageError('')
    setNotice('')
    try {
      const updated = await uploadCustomerProfileImage(imageSelection.file)
      setProfile(updated)
      setImageSelection(null)
      setNotice('Your profile photo was updated.')
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : 'The profile photo could not be uploaded.',
      )
    } finally {
      setIsUploading(false)
    }
  }

  async function removeImage() {
    if (isRemovingImage) return
    setIsRemovingImage(true)
    setImageError('')
    setNotice('')
    try {
      const updated = await removeCustomerProfileImage()
      setProfile(updated)
      setImageSelection(null)
      setNotice('Your profile photo was removed.')
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : 'The profile photo could not be removed.',
      )
    } finally {
      setIsRemovingImage(false)
    }
  }

  async function loadOrders() {
    const customerOrders = await getCustomerOrders()
    setOrders(customerOrders)
  }

  async function cancelOrder(orderNumber: string) {
    setBusyOrder(orderNumber)
    setActionError('')
    try {
      await cancelCustomerOrder(orderNumber)
      await loadOrders()
      setNotice(`Order ${orderNumber} was cancelled.`)
    } catch (error) {
      if (error instanceof CustomerApiError && error.status === 401) {
        setIsSignedOut(true)
      } else {
        setActionError(
          error instanceof Error ? error.message : 'This order could not be cancelled.',
        )
      }
    } finally {
      setBusyOrder('')
    }
  }

  async function removeWishlistProduct(product: CustomerWishlistProduct) {
    setActionError('')
    try {
      await removeCustomerWishlistItem(product.slug)
      setWishlistProducts((current) =>
        current.filter((item) => item.slug !== product.slug),
      )
      await refreshWishlist()
      setNotice(`${product.name} was removed from your wishlist.`)
    } catch (error) {
      if (error instanceof CustomerApiError && error.status === 401) {
        setIsSignedOut(true)
      } else {
        setActionError(
          error instanceof Error ? error.message : 'The wishlist could not be updated.',
        )
      }
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isChangingPassword) return
    setPasswordError('')
    setPasswordNotice('')
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }

    setIsChangingPassword(true)
    try {
      const result = await changeCustomerPassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
      )
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordNotice(result.message)
    } catch (error) {
      if (error instanceof CustomerApiError && error.status === 401) {
        setIsSignedOut(true)
      } else {
        setPasswordError(
          error instanceof Error ? error.message : 'Your password could not be changed.',
        )
      }
    } finally {
      setIsChangingPassword(false)
    }
  }

  async function signOut() {
    setIsLoggingOut(true)
    setActionError('')
    try {
      await logoutCustomer()
      setIsSignedOut(true)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Sign out failed.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (isSignedOut) {
    return (
      <Navigate
        replace
        state={{ from: `/account/profile?section=${activeSection}` }}
        to="/login"
      />
    )
  }

  const navItems = (
    <>
      {sections.map(({ id, label, icon: Icon }) => (
        <button
          aria-current={activeSection === id ? 'page' : undefined}
          className={`flex min-h-11 items-center gap-3 px-3 text-left text-sm transition-colors lg:w-full ${
            activeSection === id
              ? 'bg-obsidian text-white'
              : 'text-obsidian hover:bg-obsidian/5'
          }`}
          key={id}
          onClick={() => selectSection(id)}
          type="button"
        >
          <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
          {label}
        </button>
      ))}
    </>
  )

  return (
    <div className="min-h-[65vh] bg-[#f8f7f5] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto grid w-full max-w-[1400px] gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-9">
        <aside className="h-fit rounded-2xl border border-[#e9e5dd] bg-white p-2 sm:p-3 lg:sticky lg:top-28 lg:min-h-[590px] lg:p-2">
          <h2 className="px-3 pb-3 pt-2 font-display text-2xl">My Account</h2>
          <nav aria-label="Account sections" className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {navItems}
          </nav>
          <div className="mt-3 border-t border-[#e9e5dd] pt-3">
            <button
              className="flex min-h-11 w-full items-center gap-3 px-3 text-left text-sm text-obsidian transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-60"
              disabled={isLoggingOut}
              onClick={() => void signOut()}
              type="button"
            >
              {isLoggingOut ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
              ) : (
                <LogOut aria-hidden="true" size={18} strokeWidth={1.7} />
              )}
              {isLoggingOut ? 'Signing out…' : 'Log Out'}
            </button>
          </div>
        </aside>

        <main className="min-w-0">
          <header className="mb-6">
            <p className="mb-1 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              Your account
            </p>
            <h1 className="font-display text-4xl tracking-[-0.04em] sm:text-5xl">
              {currentSectionContent.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
              {currentSectionContent.description}
            </p>
          </header>

          {notice && (
            <p
              aria-live="polite"
              className="mb-5 flex items-center gap-2 rounded-xl border border-[#d6e5d7] bg-[#edf5ed] px-4 py-3 text-sm text-[#345b3c]"
              role="status"
            >
              <Check aria-hidden="true" size={16} /> {notice}
            </p>
          )}

          {actionError && (
            <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
              {actionError}
            </p>
          )}

          {isLoading ? (
            <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-ink-muted">
              <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
              Loading your account…
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900" role="alert">
              <p>{loadError}</p>
              <button
                className="mt-3 rounded-full border border-red-300 px-4 py-2 text-xs font-semibold"
                onClick={retryProfileLoad}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : profile ? (
            <>
              {activeSection === 'profile' && (
                <div className="space-y-4">
                  <section className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-[#f1eee8] text-ink-muted sm:size-28">
                        {imagePreview || profile.profileImage?.url ? (
                          <img
                            alt="Your profile"
                            className="h-full w-full object-cover"
                            src={imagePreview || profile.profileImage?.url || ''}
                          />
                        ) : (
                          <UserRound aria-hidden="true" size={38} strokeWidth={1.4} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-2xl">Profile Photo</h2>
                        <p className="mt-1 text-sm text-ink-muted">JPEG, PNG, or WebP · Max 5 MB</p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-obsidian px-4 text-xs font-semibold text-white transition-colors hover:bg-[#34332f]">
                            <Upload aria-hidden="true" size={15} />
                            {profile.profileImage ? 'Upload New Photo' : 'Upload Photo'}
                            <input
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              disabled={isUploading}
                              onChange={selectProfileImage}
                              type="file"
                            />
                          </label>
                          {profile.profileImage && (
                            <button
                              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ddd7ce] px-4 text-xs font-medium transition-colors hover:bg-[#f8f6f2] disabled:opacity-60"
                              disabled={isRemovingImage || isUploading}
                              onClick={() => void removeImage()}
                              type="button"
                            >
                              {isRemovingImage ? (
                                <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                              ) : (
                                <Trash2 aria-hidden="true" size={15} />
                              )}
                              Remove
                            </button>
                          )}
                          {imageSelection && (
                            <button
                              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ddd7ce] px-4 text-xs font-semibold disabled:opacity-60"
                              disabled={isUploading}
                              onClick={() => void uploadImage()}
                              type="button"
                            >
                              {isUploading ? (
                                <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                              ) : (
                                <Camera aria-hidden="true" size={15} />
                              )}
                              {isUploading ? 'Uploading…' : 'Save Photo'}
                            </button>
                          )}
                        </div>
                        {imageError && (
                          <p className="mt-3 text-xs text-red-800" role="alert">
                            {imageError}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <form className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6" onSubmit={saveProfile}>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-[#f3f0eb]">
                          <UserRound aria-hidden="true" size={18} />
                        </span>
                        <div>
                          <h2 className="font-display text-2xl">Personal Information</h2>
                          <p className="mt-1 text-xs text-ink-muted">Your account and contact details.</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        autoComplete="name"
                        label="Full name"
                        maxLength={100}
                        onChange={(event) => updatePersonalField('name', event.currentTarget.value)}
                        required
                        value={form.name}
                      />
                      <Input
                        autoComplete="email"
                        label="Email address"
                        maxLength={254}
                        onChange={(event) => updatePersonalField('email', event.currentTarget.value)}
                        required
                        type="email"
                        value={form.email}
                      />
                      <Input
                        autoComplete="tel"
                        label="Phone number"
                        maxLength={30}
                        onChange={(event) => updatePersonalField('phone', event.currentTarget.value)}
                        placeholder="Add a phone number"
                        type="tel"
                        value={form.phone}
                      />
                    </div>
                    {saveError && (
                      <p className="mt-4 text-sm text-red-800" role="alert">
                        {saveError}
                      </p>
                    )}
                    <div className="mt-5 flex justify-end">
                      <button
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-semibold text-white transition-colors hover:bg-[#34332f] disabled:opacity-60"
                        disabled={isSaving}
                        type="submit"
                      >
                        {isSaving ? (
                          <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                        ) : (
                          <Save aria-hidden="true" size={15} />
                        )}
                        {isSaving ? 'Saving…' : 'Save Changes'}
                      </button>
                    </div>
                  </form>

                  <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#f3f0eb]">
                        <ShieldCheck aria-hidden="true" size={19} />
                      </span>
                      <div>
                        <h2 className="font-display text-xl">Security</h2>
                        <p className="mt-1 text-xs text-ink-muted">
                          Manage your password and keep your account secure.
                        </p>
                      </div>
                    </div>
                    <button
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ddd7ce] px-4 text-xs font-semibold hover:bg-[#f8f6f2]"
                      onClick={() => selectSection('settings')}
                      type="button"
                    >
                      <KeyRound aria-hidden="true" size={15} />
                      Change Password
                      <ArrowRight aria-hidden="true" size={15} />
                    </button>
                  </section>
                </div>
              )}

              {activeSection === 'addresses' && (
                <form className="space-y-4" onSubmit={saveProfile}>
                  <section className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-[#f3f0eb]">
                          <MapPin aria-hidden="true" size={18} />
                        </span>
                        <div>
                          <h2 className="font-display text-2xl">Delivery Addresses</h2>
                          <p className="mt-1 text-xs text-ink-muted">Manage up to 20 saved addresses.</p>
                        </div>
                      </div>
                      <button
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#ddd7ce] px-4 text-xs font-medium hover:bg-[#f8f6f2] disabled:opacity-50"
                        disabled={form.addresses.length >= 20}
                        onClick={addAddress}
                        type="button"
                      >
                        <Plus aria-hidden="true" size={15} /> Add Address
                      </button>
                    </div>

                    {form.addresses.length ? (
                      <div className="space-y-4">
                        {form.addresses.map((address, index) => (
                          <fieldset
                            className="min-w-0 rounded-xl border border-[#e9e5dd] bg-[#fcfbf9] p-4 sm:p-5"
                            key={address._id ?? `new-${index}`}
                          >
                            <legend className="sr-only">Delivery address {index + 1}</legend>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                                {address.label || `Address ${index + 1}`}
                              </span>
                              <div className="flex items-center gap-3">
                                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                                  <input
                                    checked={Boolean(address.isDefault)}
                                    className="size-4 accent-obsidian"
                                    name="default-address"
                                    onChange={() =>
                                      setForm((current) => ({
                                        ...current,
                                        addresses: current.addresses.map((entry, itemIndex) => ({
                                          ...entry,
                                          isDefault: itemIndex === index,
                                        })),
                                      }))
                                    }
                                    type="radio"
                                  />
                                  Default
                                </label>
                                <button
                                  aria-label={`Remove address ${index + 1}`}
                                  className="grid size-9 place-items-center rounded-full text-ink-muted transition-colors hover:bg-red-50 hover:text-red-800"
                                  onClick={() => removeAddress(index)}
                                  type="button"
                                >
                                  <Trash2 aria-hidden="true" size={15} />
                                </button>
                              </div>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                              <Input
                                label="Address label"
                                maxLength={40}
                                onChange={(event) => updateAddress(index, { label: event.currentTarget.value })}
                                placeholder="Home, work…"
                                value={address.label ?? ''}
                              />
                              <Input
                                autoComplete="name"
                                label="Recipient name"
                                maxLength={100}
                                onChange={(event) => updateAddress(index, { recipientName: event.currentTarget.value })}
                                required
                                value={address.recipientName}
                              />
                              <Input
                                autoComplete="tel"
                                label="Address phone"
                                maxLength={30}
                                onChange={(event) => updateAddress(index, { phone: event.currentTarget.value })}
                                required
                                type="tel"
                                value={address.phone}
                              />
                              <Input
                                autoComplete="address-line1"
                                label="Address line 1"
                                maxLength={150}
                                onChange={(event) => updateAddress(index, { line1: event.currentTarget.value })}
                                required
                                value={address.line1}
                              />
                              <Input
                                autoComplete="address-line2"
                                label="Address line 2"
                                maxLength={150}
                                onChange={(event) => updateAddress(index, { line2: event.currentTarget.value })}
                                value={address.line2 ?? ''}
                              />
                              <Input
                                autoComplete="address-level2"
                                label="City"
                                maxLength={100}
                                onChange={(event) => updateAddress(index, { city: event.currentTarget.value })}
                                required
                                value={address.city}
                              />
                              <Input
                                autoComplete="address-level1"
                                label="Region / State"
                                maxLength={100}
                                onChange={(event) => updateAddress(index, { region: event.currentTarget.value })}
                                value={address.region ?? ''}
                              />
                              <Input
                                autoComplete="postal-code"
                                label="Postal code"
                                maxLength={20}
                                onChange={(event) => updateAddress(index, { postalCode: event.currentTarget.value })}
                                value={address.postalCode ?? ''}
                              />
                              <Input
                                autoComplete="country-name"
                                label="Country"
                                maxLength={100}
                                onChange={(event) => updateAddress(index, { country: event.currentTarget.value })}
                                required
                                value={address.country}
                              />
                            </div>
                          </fieldset>
                        ))}
                      </div>
                    ) : (
                      <div className="grid min-h-44 place-items-center rounded-xl border border-dashed border-[#d7d0c6] text-center">
                        <div>
                          <MapPin aria-hidden="true" className="mx-auto mb-2 text-ink-muted" size={20} />
                          <p className="text-sm font-medium">No saved addresses</p>
                          <p className="mt-1 text-xs text-ink-muted">Add a delivery address to your account.</p>
                        </div>
                      </div>
                    )}
                    {saveError && (
                      <p className="mt-4 text-sm text-red-800" role="alert">
                        {saveError}
                      </p>
                    )}
                    <div className="mt-5 flex justify-end">
                      <button
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-semibold text-white disabled:opacity-60"
                        disabled={isSaving}
                        type="submit"
                      >
                        {isSaving ? (
                          <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                        ) : (
                          <Save aria-hidden="true" size={15} />
                        )}
                        {isSaving ? 'Saving…' : 'Save Addresses'}
                      </button>
                    </div>
                  </section>
                </form>
              )}

              {activeSection === 'orders' && (
                <section className="space-y-4">
                  {ordersError && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
                      {ordersError}
                    </p>
                  )}
                  {ordersLoading ? (
                    <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-ink-muted">
                      <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
                      Loading your orders…
                    </div>
                  ) : orders.length ? (
                    orders.map((order) => (
                      <article
                        className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6"
                        key={order.orderNumber}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eeeae4] pb-4">
                          <div>
                            <p className="break-all text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
                              Order {order.orderNumber}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                              <Clock3 aria-hidden="true" size={13} />
                              Placed {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#f3f0eb] px-3 py-1.5 text-xs font-semibold">
                            {statusLabel(order.status)}
                          </span>
                        </div>
                        <div className="mt-4 space-y-3">
                          {order.items.map((item, index) => (
                            <div className="flex items-center gap-3" key={`${item.name}-${index}`}>
                              <img
                                alt=""
                                className="size-14 rounded-lg bg-[#f3f0eb] object-cover"
                                src={item.image}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">{item.name}</p>
                                <p className="mt-1 text-xs text-ink-muted">
                                  {item.color} / {item.size} · Qty {item.quantity}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeae4] pt-4">
                          <div className="text-sm">
                            <span className="text-ink-muted">Total </span>
                            <strong>{formatCurrency(order.total)}</strong>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {(order.status === 'pending' || order.status === 'confirmed') && (
                              <button
                                className="min-h-9 rounded-full border border-[#ddd7ce] px-4 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:opacity-60"
                                disabled={busyOrder === order.orderNumber}
                                onClick={() => void cancelOrder(order.orderNumber)}
                                type="button"
                              >
                                {busyOrder === order.orderNumber ? 'Cancelling…' : 'Cancel order'}
                              </button>
                            )}
                            <Link
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-obsidian px-4 text-xs font-semibold text-white hover:bg-[#34332f]"
                              to={`/track-order?trackingNumber=${encodeURIComponent(order.trackingNumber)}`}
                            >
                              Track order <ArrowRight aria-hidden="true" size={14} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-[#d7d0c6] bg-white p-6 text-center">
                      <div>
                        <Package aria-hidden="true" className="mx-auto mb-3 text-ink-muted" size={28} />
                        <h2 className="font-display text-2xl">No orders yet</h2>
                        <p className="mt-2 text-sm text-ink-muted">Your purchases will appear here.</p>
                        <Link className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4" to="/shop">
                          Explore the shop <ArrowRight aria-hidden="true" size={15} />
                        </Link>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {activeSection === 'wishlist' && (
                <section>
                  {wishlistError && (
                    <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
                      {wishlistError}
                    </p>
                  )}
                  {wishlistLoading ? (
                    <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-ink-muted">
                      <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
                      Loading your wishlist…
                    </div>
                  ) : wishlistProducts.length ? (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {wishlistProducts.map((product) => (
                        <article className="overflow-hidden rounded-2xl border border-[#e9e5dd] bg-white" key={product.id}>
                          <Link className="block aspect-[0.9/1] overflow-hidden bg-[#f3f0eb]" to={`/product/${product.slug}`}>
                            <img alt={product.name} className="size-full object-cover transition-transform duration-500 hover:scale-[1.03]" src={product.image} />
                          </Link>
                          <div className="p-4">
                            <Link className="font-medium leading-snug hover:underline" to={`/product/${product.slug}`}>
                              {product.name}
                            </Link>
                            <p className="mt-2 text-sm font-semibold">
                              {formatCurrency(product.discountPrice ?? product.price)}
                            </p>
                            <div className="mt-4 flex items-center justify-between gap-3">
                              <Link className="text-xs font-semibold underline underline-offset-4" to={`/product/${product.slug}`}>
                                View product
                              </Link>
                              <button
                                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#ddd7ce] px-3 text-xs font-medium hover:bg-red-50 hover:text-red-800"
                                onClick={() => void removeWishlistProduct(product)}
                                type="button"
                              >
                                <Trash2 aria-hidden="true" size={14} /> Remove
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-[#d7d0c6] bg-white p-6 text-center">
                      <div>
                        <Heart aria-hidden="true" className="mx-auto mb-3 text-ink-muted" size={28} />
                        <h2 className="font-display text-2xl">Your wishlist is empty</h2>
                        <p className="mt-2 text-sm text-ink-muted">Save pieces you love and find them here.</p>
                        <Link className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4" to="/shop">
                          Browse products <ArrowRight aria-hidden="true" size={15} />
                        </Link>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {activeSection === 'settings' && (
                <div className="space-y-4">
                  <section className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#f3f0eb]">
                        <Settings2 aria-hidden="true" size={18} />
                      </span>
                      <div>
                        <h2 className="font-display text-2xl">Account Details</h2>
                        <p className="mt-1 text-xs text-ink-muted">Your account status and membership information.</p>
                      </div>
                    </div>
                    <dl className="mt-5 grid gap-4 border-t border-[#eeeae4] pt-5 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-ink-muted">Email address</dt>
                        <dd className="mt-1 flex items-center gap-2 text-sm font-medium">
                          <Mail aria-hidden="true" size={15} /> {profile.email}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Email verification</dt>
                        <dd className="mt-1 text-sm font-medium">
                          {profile.emailVerifiedAt ? 'Verified' : 'Not verified'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Member since</dt>
                        <dd className="mt-1 text-sm font-medium">{formatDate(profile.createdAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Saved addresses</dt>
                        <dd className="mt-1 text-sm font-medium">{profile.addresses.length}</dd>
                      </div>
                    </dl>
                    {!profile.emailVerifiedAt && (
                      <p className="mt-5 border border-[#e9e5dd] bg-[#fcfbf9] p-3 text-xs leading-5 text-ink-muted">
                        Email verification is not available yet. Your sign-in email can still be updated from My Profile.
                      </p>
                    )}
                  </section>

                  <form className="rounded-2xl border border-[#e9e5dd] bg-white p-5 sm:p-6" onSubmit={savePassword}>
                    <div className="mb-5 flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#f3f0eb]">
                        <KeyRound aria-hidden="true" size={18} />
                      </span>
                      <div>
                        <h2 className="font-display text-2xl">Change Password</h2>
                        <p className="mt-1 text-xs text-ink-muted">Use your current password to set a new one.</p>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        autoComplete="current-password"
                        label="Current password"
                        maxLength={72}
                        onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.currentTarget.value }))}
                        required
                        type="password"
                        value={passwordForm.currentPassword}
                      />
                      <span className="hidden sm:block" />
                      <Input
                        autoComplete="new-password"
                        label="New password (12+ characters)"
                        maxLength={72}
                        minLength={12}
                        onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.currentTarget.value }))}
                        required
                        type="password"
                        value={passwordForm.newPassword}
                      />
                      <Input
                        autoComplete="new-password"
                        label="Confirm new password"
                        maxLength={72}
                        minLength={12}
                        onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.currentTarget.value }))}
                        required
                        type="password"
                        value={passwordForm.confirmPassword}
                      />
                    </div>
                    {passwordError && (
                      <p className="mt-4 text-sm text-red-800" role="alert">{passwordError}</p>
                    )}
                    {passwordNotice && (
                      <p className="mt-4 text-sm text-[#345b3c]" role="status">{passwordNotice}</p>
                    )}
                    <div className="mt-5 flex justify-end">
                      <button
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-semibold text-white disabled:opacity-60"
                        disabled={isChangingPassword}
                        type="submit"
                      >
                        {isChangingPassword ? (
                          <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                        ) : (
                          <KeyRound aria-hidden="true" size={15} />
                        )}
                        {isChangingPassword ? 'Updating…' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          ) : null}
        </main>
      </div>
    </div>
  )
}
