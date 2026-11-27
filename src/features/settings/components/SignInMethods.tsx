import { KeyRound } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/Item';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1Z" />
    <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.87 8.88 4.76 12 4.76Z" />
  </svg>
);

const ICON_TILE = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-2';

type SignInMethodsProps = {
  email: string;
  hasGoogle: boolean;
  hasPassword: boolean;
};

export const SignInMethods = ({ email, hasGoogle, hasPassword }: SignInMethodsProps) => (
  <div className="mb-6 max-w-md">
    <h3 className="mb-2 text-sm font-medium text-text-primary">Sign-in methods</h3>

    <ItemGroup variant="divided" className="rounded-md border border-border">
      <Item variant="padded">
        <div className={ICON_TILE}>
          <GoogleIcon />
        </div>
        <ItemContent className="gap-0.5">
          <ItemTitle>Google</ItemTitle>
          <ItemDescription className="truncate">
            {hasGoogle ? email : 'Sign in with one click'}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge color={hasGoogle ? 'success' : 'neutral'} dot>
            {hasGoogle ? 'Connected' : 'Not connected'}
          </Badge>
        </ItemActions>
      </Item>

      <Item variant="padded">
        <div className={ICON_TILE}>
          <KeyRound className="h-5 w-5 text-text-secondary" aria-hidden="true" />
        </div>
        <ItemContent className="gap-0.5">
          <ItemTitle>Email & password</ItemTitle>
          <ItemDescription className="truncate">
            {hasPassword ? `Sign in with ${email}` : 'Set a password below to enable'}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge color={hasPassword ? 'success' : 'neutral'} dot>
            {hasPassword ? 'Enabled' : 'Not set'}
          </Badge>
        </ItemActions>
      </Item>
    </ItemGroup>
  </div>
);