import React from 'react';
import {registerRoot, Still} from 'remotion';
import {Post, POST_W, POST_H} from './Post';
import {Post2, POST2_W, POST2_H} from './Post2';
import {Post3, POST3_W, POST3_H} from './Post3';
import {Post4, POST4_W, POST4_H} from './Post4';
import {Post5, POST5_W, POST5_H} from './Post5';
import {Post6, POST6_W, POST6_H} from './Post6';
import {Post7, POST7_W, POST7_H} from './Post7';
import {Post8, POST8_W, POST8_H} from './Post8';
import {Post9, POST9_W, POST9_H} from './Post9';
import {Post10, POST10_W, POST10_H} from './Post10';
import {Post11, POST11_W, POST11_H} from './Post11';
import {Post12, POST12_W, POST12_H} from './Post12';

const PromoRoot: React.FC = () =>
  React.createElement(React.Fragment, null,
    React.createElement(Still, {id: 'LinkedInPost', component: Post, width: POST_W, height: POST_H}),
    React.createElement(Still, {id: 'LinkedInPost2', component: Post2, width: POST2_W, height: POST2_H}),
    React.createElement(Still, {id: 'LinkedInPost3', component: Post3, width: POST3_W, height: POST3_H}),
    React.createElement(Still, {id: 'LinkedInPost4', component: Post4, width: POST4_W, height: POST4_H}),
    React.createElement(Still, {id: 'LinkedInPost5', component: Post5, width: POST5_W, height: POST5_H}),
    React.createElement(Still, {id: 'LinkedInPost6', component: Post6, width: POST6_W, height: POST6_H}),
    React.createElement(Still, {id: 'LinkedInPost7', component: Post7, width: POST7_W, height: POST7_H}),
    React.createElement(Still, {id: 'LinkedInPost8', component: Post8, width: POST8_W, height: POST8_H}),
    React.createElement(Still, {id: 'LinkedInPost9', component: Post9, width: POST9_W, height: POST9_H}),
    React.createElement(Still, {id: 'LinkedInPost10', component: Post10, width: POST10_W, height: POST10_H}),
    React.createElement(Still, {id: 'LinkedInPost11', component: Post11, width: POST11_W, height: POST11_H}),
    React.createElement(Still, {id: 'LinkedInPost12', component: Post12, width: POST12_W, height: POST12_H}),
  );

registerRoot(PromoRoot);
