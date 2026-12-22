import { CopyButton } from '@components/Copy';
import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

const VISIBLE_LINES = 15;

const ErrorMessageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  text-align: left;
`;

const ErrorMessageTextContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  padding: 12px 8px 12px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.dark20};
  text-align: left;
  position: relative;

  .copy-error {
    position: absolute;
    top: 4px;
    right: 16px;
    opacity: 0;
    transition: opacity 0.10s;
  }

  &:hover .copy-error {
    opacity: 1;
  }
`;

const ErrorMessageTitle = styled.span`
  ${({ theme }) => theme.fonts.normalRegular}
  color: ${({ theme }) => theme.colors.text400};
  user-select: none;
`;

const ErrorMessageText = styled.pre`
  margin: 0;
  ${({ theme }) => theme.fonts.normalRegular}
  line-height: 1.5em;
  max-height: ${VISIBLE_LINES * 1.5}em;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  color: ${({ theme }) => theme.colors.text400};

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-thumb {
    background-color: ${({ theme }) => theme.colors.dark12};
    opacity: 0.8;
    box-sizing: border-box;
    border: 1px solid ${({ theme }) => theme.colors.text500};
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background-color: ${({ theme }) => theme.colors.dark15};
    border-color: ${({ theme }) => theme.colors.text400};
  }
`;

type ErrorMessageProps = {
  message: string;
};

export const ErrorMessage = ({ message }: ErrorMessageProps) => {
  const { t } = useTranslation();

  return (
    <ErrorMessageContainer>
      <ErrorMessageTitle>{t('error_page_message_title')}</ErrorMessageTitle>
      <ErrorMessageTextContainer>
        <ErrorMessageText>{message}</ErrorMessageText>
        <span className="copy-error">
          <CopyButton dataToCopy={message} message={t('error_page_copy')} />
        </span>
      </ErrorMessageTextContainer>
    </ErrorMessageContainer>
  );
};
