<template>
  <div class="login" :style="'background-image:url(' + Background + ');'">
    <el-form
      ref="loginForm"
      :model="loginForm"
      :rules="loginRules"
      label-position="left"
      label-width="0px"
      class="login-form"
    >
      <h3 class="title"> 智能印刷管理系统</h3>
      <el-form-item prop="selectVal">
        <el-input
          v-model="loginForm.selectVal"
          placeholder="工厂"
          @change="selectValChange"
        >
          <i
            slot="prefix"
            class="el-icon-s-platform el-input__icon input-icon"
            style="color:#989ba0;"
          />
        </el-input>
        <!-- <el-select
          v-model="loginForm.selectVal"
          clearable
          :loading="selectLoading"
          placeholder="请选择所属工厂"
          value-key="id"
          style="width:335px"
          @change="changeVal"
          @visible-change="getFactList"
        >
          <template slot="prefix">
            <i
              style="color:#989ba0"
              class="el-icon-s-platform el-input__icon input-icon"
            />
          </template>
          <el-option
            v-for="item in factList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select> -->
      </el-form-item>
      <el-form-item prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          auto-complete="off"
          placeholder="账号"
        >
          <svg-icon
            slot="prefix"
            icon-class="user"
            class="el-input__icon input-icon"
          />
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          auto-complete="off"
          placeholder="密码"
          @keyup.enter.native="handleLogin"
        >
          <svg-icon
            slot="prefix"
            icon-class="password"
            class="el-input__icon input-icon"
          />
        </el-input>
      </el-form-item>
      <el-checkbox v-model="loginForm.rememberMe" style="margin:0 0 25px 0;"
        >记住我</el-checkbox
      >
      <el-form-item style="width:100%;">
        <el-button
          :loading="loading"
          size="medium"
          type="primary"
          style="width:100%;"
          @click.native.prevent="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <div v-if="$store.state.settings.showFooter" id="el-login-footer">
      <span
        style="user-select:none;"
        v-html="$store.state.settings.footerTxt"
      />
      <!-- <span>⋅</span> -->
      <a id="gateway" href="https://beian.miit.gov.cn" target="_blank">
        {{ $store.state.settings.caseNumber }}
      </a>
      <div style="display:flex;align-items: center;justify-content: center;">
        <p style="user-select:none;">苏州久软信息科技有限公司  版权所有</p>
        <router-link
          v-if="!isSaas && instance"
          to="/authorization"
          style="padding-left:8px;"
          >授权</router-link
        >
      </div>
    </div>
    <!-- 弹窗注册 -->
    <el-dialog
      title="系统注册"
      :visible.sync="isDialogShow"
      width="width"
      :before-close="dialogBeforeClose"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <!-- <div class="dialog_top">
        <div>
          <span>注册码：</span>
          <el-input
            style="width: 85%"
            v-model="dataForm.instanceId"
            placeholder="请输入注册码"
          />
        </div>
        <el-button
          type="primary"
          size="mini"
          @click="submit"
        >确定</el-button>
      </div> -->
      <el-form ref="form" :model="dataForm" label-width="90px">
        <el-form-item label="注册码：">
          <el-input v-model="dataForm.instanceId" placeholder=""></el-input>
        </el-form-item>
      </el-form>
      <!-- 底部按钮 -->
      <div class="dialog_bottom">
        <el-button
          type="primary"
          size="mini"
          @click="submit"
        >确定</el-button>
      </div>
      <el-collapse v-model="activeName" accordion>
        <el-collapse-item title="数据源设置" name="1">
          <el-form ref="dataRef" :model="dataForm" label-width="90px">
            <el-form-item label="数据库地址">
              <el-input v-model="dataForm.dbServer" placeholder="请输入数据库地址"></el-input>
            </el-form-item>
            <el-form-item label="数据库端口">
              <el-input v-model="dataForm.dbPort" placeholder="请输入数据库端口"></el-input>
            </el-form-item>
            <el-form-item label="数据库账号">
              <el-input v-model="dataForm.sa" placeholder="请输入数据库账号"></el-input>
            </el-form-item>
            <el-form-item label="数据库密码">
              <el-input v-model="dataForm.password" placeholder="请输入数据库密码" show-password></el-input>
            </el-form-item>
            <el-form-item label="数据库名称">
              <el-input v-model="dataForm.dbName" placeholder="请输入数据库名称"></el-input>
            </el-form-item>
          </el-form>
        </el-collapse-item>
      </el-collapse>
    </el-dialog>
  </div>
</template>

<script>
import { getErpSettingData, getHybrid } from "@/api/system/sys";
import Config from "@/settings";
import {
  getFactoryList,
  layoutData,
  getIsSaas,
  sendOfficerMassage,
  mqttInit,
  getInitInstance,
  addFactory,
} from "@/api/login";
import Cookies from "js-cookie";
import Background from "@/assets/images/background.jpg";
import { isJD } from "@/api/order";
export default {
  name: "Login",
  data() {
    return {
      activeName: '0',
      dataForm: {
        dbServer: '127.0.0.1',
        dbPort: '3306',
        sa: 'root',
        password: '123456',
        dbName: 'ipm4',
        instanceId: '',
        // 是否同步菜单
        syncMenu: 1,
        // hybrid开关
        hybridOpen: 1,
        // ipm开关
        ipmOpen: 1
      },
      code: '',
      isDialogShow: true,
      Background: Background,
      cookiePass: "",
      loginForm: {
        username: "",
        password: "",
        rememberMe: false,
        selectVal: "",
      },
      loginRules: {
        username: [
          { required: true, trigger: "blur", message: "用户名不能为空" }
        ],
        password: [
          { required: true, trigger: "blur", message: "密码不能为空" }
        ],
        selectVal: [{ required: true, trigger: "blur", message: "请输入工厂" }]
      },
      loading: false,
      redirect: undefined,
      factList: [],
      selectLoading: true,
      isSaas: true,
      instance: false
    };
  },
  watch: {
    $route: {
      handler: function(route) {
        this.redirect = route.query && route.query.redirect;
      },
      immediate: true
    },
    instance: {
      handler(val) {
        if (val) {
          this.isDialogShow = true;
        } else {
          this.isDialogShow = false;
        }
      },
      immediate: true
    },
  },
  created() {
    // 获取是否saas
    this.getIsSaas();
    this.initInstance()
    if(this.$route.query.password){
      this.loginForm.selectVal = this.$route.query.factory
      this.loginForm.username = this.$route.query.username
      this.loginForm.password = this.$route.query.password
      this.$nextTick(()=>{
        this.handleLogin()
      })
      return
    }
    if (this.$route.query.factory) {
      this.loginForm.selectVal = this.$route.query.factory;
    }
    // 先加载一遍下拉列表
    /* this.getFactList() */
    // 获取用户名密码等Cookie
    this.getCookie();
    // token 过期提示
    this.point();

  },

  methods: {
    // 关闭弹窗
    dialogBeforeClose() {
      this.isDialogShow = false;
    },
    // 提交新建工厂
    submit() {
      if (
        this.dataForm.instanceId && this.dataForm.instanceId != ''
      ) {
        addFactory(this.dataForm).then(res => {
          if (res.success) {
            this.isDialogShow = false;
          }
        }).catch(() => {})
      } else {
        this.$message({
          message: '请输入注册码！',
          type: 'warning',
          showClose: true,
          duration: 1000,
        })
      }
    },
    changeVal(e) {},
    // 获取ERP设置数据
    getErpSettingData() {
      getErpSettingData()
        .then(res => {
          if (res.success) {
            this.showLog(res.data.content);
          }
        })
        .catch(error => {
          console.log(error);
        });
    },

    // 获取hybird数据
    getHybrid() {
      getHybrid()
        .then(res => {
          if (res.success) {
            if (res.data.content) {
              let URL = "";
              switch (window.IS_HYBRID) {
                case 1:
                  URL = res.data.content + "/elecroc";
                  break;
                case 2:
                  URL = res.data.content + "/Hybrid"; // 针对 Hybrid
                  break;
              }
              sessionStorage.setItem("HYBRID_API", URL);
            } else {
              sessionStorage.setItem("HYBRID_API", "");
            }
            // console.log(res.data.content, "hybirdapi")
          }
        })
        .catch(error => {
          console.log(error);
        });
    },
    // 数据反显
    showLog(arr) {
      arr.forEach(item => {
        if (item.sysKey === "TAX_RATE") {
          localStorage.setItem("taxRate", item.sysValue ? item.sysValue : 0);
        }
        if (item.sysKey === "NUMBER_DECIMAL") {
          localStorage.setItem(
            "numberDecimal",
            item.sysValue ? item.sysValue : 2
          );
        }
        if (item.sysKey === "PRICE_DECIMAL") {
          localStorage.setItem(
            "priceDecimal",
            item.sysValue ? item.sysValue : 2
          );
        }
        if (item.sysKey === "AMOUNT_DECIMAL") {
          localStorage.setItem(
            "amountDecimal",
            item.sysValue ? item.sysValue : 2
          );
        }
        if (item.sysKey === "原料尺寸生成规则长") {
          localStorage.setItem(
            "原料尺寸生成规则长",
            item.sysValue
          );
        }
        if (item.sysKey === "原料尺寸生成规则宽") {
          localStorage.setItem(
            "原料尺寸生成规则宽",
            item.sysValue
          );
        }
        if (item.sysKey === "采购自动入库") {
          localStorage.setItem(
            "采购自动入库",
            item.sysValue ? item.sysValue : "false"
          );
        }
        if (item.sysKey === "订单其他费用") {
          localStorage.setItem(
            "订单其他费用",
            item.sysValue ? item.sysValue : "false"
          );
        }
      });
    },
    getFactList() {
      getFactoryList().then(res => {
        if (res.success) {
          this.factList = res.data.content;
          setTimeout(() => {
            this.selectLoading = false;
          }, 100);
        }
      });
    },

    getCookie() {
      // ---
      const username = localStorage.getItem("username");
      const rememberMe = localStorage.getItem("rememberMe");
      const factory = localStorage.getItem("factory");
      let password = localStorage.getItem("password");
      // ---
      // const username = Cookies.get('username')
      // let password = Cookies.get('password')
      // const rememberMe = Cookies.get('rememberMe')
      // const factory = Cookies.get('factory')
      this.cookiePass = password === undefined ? "" : password;
      password = password === undefined ? this.loginForm.password : password;
      this.loginForm = {
        username: username === undefined ? this.loginForm.username : username,
        selectVal: factory === undefined ? this.loginForm.selectVal : factory,
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
        password: password
      };
    },
    selectValChange(val) {
      this.$router.push({
        query: {
          factory: val
        }
      });
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        const user = {
          username: this.loginForm.username,
          password: this.loginForm.password,
          rememberMe: this.loginForm.rememberMe,
          selectVal: this.loginForm.selectVal
        };
        if (valid) {
          this.loading = true;
          if (user.rememberMe) {
            Cookies.set("username", user.username, {
              expires: Config.passCookieExpires
            });
            Cookies.set("password", user.password, {
              expires: Config.passCookieExpires
            });
            Cookies.set("rememberMe", user.rememberMe, {
              expires: Config.passCookieExpires
            });
            // 记住我--保存选择的工厂信息
            Cookies.set("factory", user.selectVal, {
              expires: Config.passCookieExpires
            });
            // --------------localStorage
            localStorage.setItem("username", user.username);
            localStorage.setItem("rememberMe", user.rememberMe);
            localStorage.setItem("factory", user.selectVal);
            localStorage.setItem("password", user.password);
          } else {
            // ------
            localStorage.removeItem("username");
            localStorage.removeItem("rememberMe");
            // localStorage.removeItem("factory");
            localStorage.removeItem("password");
            // -------------
            Cookies.remove("username");
            Cookies.remove("password");
            Cookies.remove("rememberMe");
            // Cookies.remove("factory");
          }
          localStorage.setItem("factory", user.selectVal);
          this.$store
            .dispatch("Login", user)
            .then(res => {
              // 登录成功后，立即从后端获取最新的布局数据
              // 使用 flag=true 强制从后端获取，确保获得当前用户的布局配置
              return this.$store.dispatch("GetLayoutData", true).then(() => res);
            })
            .then(res => {
              this.loading = false;
              // 登录和布局数据加载完成后再跳转
              this.$router.push({ path: this.redirect || "/" });

              // 获取ERP设置
              this.getErpSettingData();
              // 获取hybrid设置
              this.getHybrid();
              this.mqttInit();
              isJD().then(res => {
                localStorage.setItem("isJD", res.data.content);
              });
              this.sendOfficerMassage(res.data.userInfo.id);
            })
            .catch(err => {
              console.log(err, "登陆失败");
              this.loading = false;
              this.$message({
                message: "登录失败，请重试",
                type: "error"
              });
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },

    point() {
      const point = Cookies.get("point") !== undefined;
      if (point) {
        this.$notify({
          title: "提示",
          message: "当前登录状态已过期，请重新登录！",
          type: "warning",
          duration: 5000
        });
        Cookies.remove("point");
      }
    },
    /**
     *拿布局数据
     */
    getLayoutData() {
      layoutData().then(res => {});
    },
    // 判断是否是saas
    async getIsSaas() {
      const res = await getIsSaas();
      if (res.success) {
        this.isSaas = res.data.content;
      }
    },
    async initInstance(){
      const res = await getInitInstance();
      if (res.success) {
        this.instance = res.data.content;
      }
    },
    async sendOfficerMassage(id) {
      const res = await sendOfficerMassage(id);
    },
    async mqttInit() {
      const res = await mqttInit();
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss">
.dialog_bottom {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-size: cover;
}

.title {
  margin: 0 auto 30px auto;
  text-align: center;
  color: #707070;
}

.login-form {
  position: absolute;
  right: 20%;
  top: 50%;
  transform: translateY(-50%);

  border-radius: 6px;
  background: #ffffff;
  width: 385px;
  padding: 25px 25px 5px 25px;

  .el-input {
    height: 38px;

    input {
      height: 38px;
    }
  }

  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 2px;
  }
}

.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}

.login-code {
  width: 33%;
  height: 38px;
  float: right;

  img {
    cursor: pointer;
    vertical-align: middle;
  }
}

#gateway:hover {
  color: #ff9900 !important;
}
</style>
