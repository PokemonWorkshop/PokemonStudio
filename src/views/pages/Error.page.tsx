import { DarkButton, PrimaryButton } from '@components/buttons';
import { ErrorMessage } from '@components/error/ErrorMessage';
import { Header } from '@components/home';
import { TooltipContext } from '@ds/Tooltip/TooltipContext';
import GlobalStyle from '@src/AppGlobalStyle';
import theme from '@src/AppTheme';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled, { ThemeProvider } from 'styled-components';

type ErrorPageProps = {
  error: Error;
};

const ErrorPageContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 24px;
  text-align: center;

  > * {
    max-width: 700px;
  }

  background-color: ${({ theme }) => theme.colors.dark12};
  color: ${({ theme }) => theme.colors.text100};
  ${({ theme }) => theme.fonts.normalMedium}
  overflow: hidden;
`;

const ErrorTitle = styled.span`
  margin: 0;
  ${({ theme }) => theme.fonts.titlesHeadline1}
  color: ${({ theme }) => theme.colors.text100};
  user-select: none;
`;

const ErrorDescription = styled.p`
  margin: 0;
  ${({ theme }) => theme.fonts.normalRegular}
  color: ${({ theme }) => theme.colors.text400};
  user-select: none;
`;

const ErrorButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const ErrorActions = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  span {
    ${({ theme }) => theme.fonts.normalRegular}
    color: ${({ theme }) => theme.colors.warningBase};
  }
`;

export const ErrorPage = ({ error }: ErrorPageProps) => {
  const { t } = useTranslation();
  const isDev = window.api.isDev;
  const [appVersion, setAppVersion] = useState('');
  const [copied, setCopied] = useState(false);

  const copyError = () => {
    navigator.clipboard.writeText(error.message).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  useEffect(() => {
    window.api.getAppVersion().then((version) => setAppVersion(version));

    return () => {};
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <TooltipContext>
        <GlobalStyle />
        <div />
        <ErrorPageContainer>
          <Header>
            {t('version_current_version_editor', {
              current_version_editor: appVersion,
            })}
          </Header>
          <ErrorTitle>{t('error_page_title')}</ErrorTitle>
          <ErrorDescription>{t('error_page_description')}</ErrorDescription>
          {error && <ErrorMessage message={error.message} />}
          <ErrorActions>
            <ErrorButtons>
              {error && <DarkButton onClick={copyError}>{copied ? t('copied') : t('error_page_copy')}</DarkButton>}
              {isDev ? (
                <PrimaryButton onClick={() => window.location.reload()}>{t('error_page_reload')}</PrimaryButton>
              ) : (
                <PrimaryButton onClick={() => window.api.relaunch()}>{t('error_page_restart')}</PrimaryButton>
              )}
            </ErrorButtons>
            {isDev && <span>{t('error_page_dev_warning')}</span>}
          </ErrorActions>
        </ErrorPageContainer>
      </TooltipContext>
    </ThemeProvider>
  );
};
